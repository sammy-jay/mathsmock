import { randomBytes, randomUUID } from "node:crypto";

import { addMonths, billingState, formatNaira, graceEnds, monthsLabel, planPrice } from "@/lib/billing";
import type { Collections } from "@/lib/server/collections";
import { appUrl } from "@/lib/server/config";
import { badRequest, HttpError, notFound } from "@/lib/server/http";
import { sendMails } from "@/lib/server/mail";
import { checkPayment } from "@/lib/server/paystack";
import { later, report } from "@/lib/server/report";
import type { Invoice, Organization, PaymentMethod, Plan } from "@/lib/types";

const DUE_DAYS = 14;

export const longDate = (value: string): string =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });

/** Refuses new work on an account whose time ran out more than the days of grace ago. */
export function requirePaid(org: Organization, message?: string): void {
  if (billingState(org, Date.now()) !== "ended" || !org.paidUntil) return;
  throw new HttpError(402, message ?? `This account ended on ${longDate(org.paidUntil)}. An owner can renew it under Billing.`);
}

type Draft = Pick<Invoice, "description" | "months" | "students" | "amount" | "selfServed">;

export function draftFromPlan(plan: Plan, students: number, selfServed: boolean): Draft {
  if (students < plan.minimumStudents) throw badRequest(`${plan.name} is for at least ${plan.minimumStudents} students.`);
  return {
    description: `${plan.name}: ${students} ${students === 1 ? "student" : "students"} for ${monthsLabel(plan.months)}`,
    months: plan.months, students, amount: planPrice(plan, students), selfServed,
  };
}

export async function createInvoice(c: Collections, org: Pick<Organization, "id" | "name">, draft: Draft): Promise<Invoice> {
  const counter = await c.counters.findOneAndUpdate({ id: "invoices" }, { $inc: { next: 1 } }, { upsert: true, returnDocument: "after" });
  const now = Date.now();
  const invoice: Invoice = {
    ...draft,
    id: randomUUID(),
    number: `INV-${String(counter?.next ?? 1).padStart(4, "0")}`,
    orgId: org.id,
    organization: org.name,
    status: "due",
    createdAt: new Date(now).toISOString(),
    dueAt: new Date(now + DUE_DAYS * 86_400_000).toISOString(),
    references: [],
  };
  await c.invoices.insertOne({ ...invoice });
  return invoice;
}

/** A reference for one payment on Paystack. A payment that fails can't have its reference used again. */
export const newReference = (invoice: Invoice): string => `${invoice.number}-${randomBytes(6).toString("hex")}`;

/**
 * Marks an invoice paid and gives the account what it paid for. It can be called
 * any number of times for one invoice, because Paystack's message and the
 * customer's own browser both report the same payment.
 */
export async function settleInvoice(
  c: Collections, id: string, payment: { method: PaymentMethod; reference: string; paidAt?: string },
): Promise<Invoice> {
  const paidAt = payment.paidAt ?? new Date().toISOString();
  const first = await c.invoices.findOneAndUpdate(
    { id, status: { $ne: "paid" } },
    { $set: { status: "paid", paidAt, method: payment.method, reference: payment.reference } },
    { returnDocument: "after", projection: { _id: 0 } },
  );
  const invoice = first ?? await c.invoices.findOne({ id }, { projection: { _id: 0 } });
  if (!invoice) throw notFound("Invoice not found.");
  if (!first && payment.method === "paystack" && invoice.reference !== payment.reference) {
    report(new Error(`Invoice ${invoice.number} has been paid twice. Refund Paystack payment ${payment.reference}, or put it towards the next invoice.`), "billing");
  }
  const paidUntil = await extendAccount(c, invoice);
  if (first) later(() => sendReceipt(c, { ...invoice, ...(paidUntil ? { paidUntil } : {}) }));
  return { ...invoice, ...(paidUntil ? { paidUntil } : {}) };
}

async function extendAccount(c: Collections, invoice: Invoice): Promise<string | undefined> {
  if (!invoice.months && !invoice.students) return undefined;
  for (let attempt = 0; attempt < 5; attempt++) {
    const org = await c.organizations.findOne({ id: invoice.orgId });
    if (!org) return undefined;
    if (org.settledInvoiceIds?.includes(invoice.id)) return (await c.invoices.findOne({ id: invoice.id }))?.paidUntil;
    const from = Math.max(Date.now(), org.paidUntil ? new Date(org.paidUntil).getTime() : 0);
    const paidUntil = invoice.months ? addMonths(new Date(from), invoice.months).toISOString() : org.paidUntil;
    // Changes only the account that was read, so two invoices paid at once both count.
    const { modifiedCount } = await c.organizations.updateOne(
      { id: org.id, settledInvoiceIds: { $ne: invoice.id }, paidUntil: org.paidUntil ?? { $exists: false } },
      {
        $set: { ...(paidUntil ? { paidUntil } : {}), ...(invoice.students ? { studentLimit: invoice.students } : {}) },
        $addToSet: { settledInvoiceIds: invoice.id },
      },
    );
    if (!modifiedCount) continue;
    if (paidUntil) await c.invoices.updateOne({ id: invoice.id }, { $set: { paidUntil } });
    return paidUntil;
  }
  throw new Error(`Invoice ${invoice.number} is paid, but its account could not be extended.`);
}

/** Checks a payment with Paystack and settles its invoice. */
export async function settlePayment(c: Collections, reference: string): Promise<"paid" | "pending" | "failed"> {
  const invoice = await c.invoices.findOne({ references: reference });
  if (!invoice) throw notFound("Payment not found.");
  const payment = await checkPayment(reference);
  if (payment.reference !== reference) throw new Error(`Paystack answered about another payment than ${reference}.`);
  if (payment.status !== "success") return ["failed", "reversed"].includes(payment.status) ? "failed" : "pending";
  if (payment.currency !== "NGN" || payment.amount < invoice.amount) {
    report(new Error(`Paystack payment ${reference} is for ${payment.currency} ${payment.amount / 100}, which does not cover ${invoice.number}.`), "billing");
    return "failed";
  }
  await settleInvoice(c, invoice.id, { method: "paystack", reference, ...(payment.paid_at ? { paidAt: new Date(payment.paid_at).toISOString() } : {}) });
  return "paid";
}

/** Everyone who should hear about an account's money. */
const ownerEmails = async (c: Collections, orgId: string): Promise<string[]> =>
  (await c.staff.find({ orgId, role: "owner", status: "active" }).project<{ email: string }>({ email: 1 }).toArray()).map((owner) => owner.email);

const billingPage = () => ({ label: "Open billing", url: `${appUrl()}/staff#billing` });

export async function sendInvoice(c: Collections, invoice: Invoice): Promise<number> {
  const owners = await ownerEmails(c, invoice.orgId);
  return sendMails(owners.map((to) => ({
    to,
    subject: `Invoice ${invoice.number} from MathsMock`,
    lines: [`There is a new invoice for ${invoice.organization}.`],
    details: [["Invoice", invoice.number], ["For", invoice.description], ["Amount", formatNaira(invoice.amount)], ["Due", longDate(invoice.dueAt)]],
    action: billingPage(),
  })));
}

async function sendReceipt(c: Collections, invoice: Invoice): Promise<void> {
  const owners = await ownerEmails(c, invoice.orgId);
  await sendMails(owners.map((to) => ({
    to,
    subject: `Receipt for ${invoice.number}`,
    lines: [`Thank you. We have received payment for ${invoice.organization}.`],
    details: [
      ["Invoice", invoice.number], ["For", invoice.description], ["Amount", formatNaira(invoice.amount)], ["Paid", longDate(invoice.paidAt ?? invoice.createdAt)],
      ...(invoice.paidUntil ? [["Account runs until", longDate(invoice.paidUntil)] as [string, string]] : []),
    ],
    action: billingPage(),
  })));
}

/** Days left when owners are reminded: twice before the end, on the day, and once the grace is over. */
const REMIND_AT = [14, 3, 0, -8];

/** Sends today's reminders. It runs once a day, and a second run on one day sends nothing more. */
export async function remindOwners(c: Collections, now = new Date()): Promise<number> {
  const day = 86_400_000;
  const accounts = await c.organizations.find({
    status: "active",
    paidUntil: { $gte: new Date(now.getTime() - 12 * day).toISOString(), $lt: new Date(now.getTime() + 15 * day).toISOString() },
  }).toArray();
  let sent = 0;
  for (const org of accounts) {
    if (!org.paidUntil) continue;
    const left = Math.floor((new Date(org.paidUntil).getTime() - now.getTime()) / day);
    // The latest reminder that is due, so that a day on which the job didn't run is made up for.
    const stage = REMIND_AT.filter((days) => left <= days).at(-1);
    if (stage === undefined) continue;
    const key = `reminder:${org.id}:${org.paidUntil}:${stage}`;
    const seen = await c.throttles.findOneAndUpdate(
      { key }, { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now.getTime() + 40 * day) } }, { upsert: true, returnDocument: "before" },
    );
    if (seen) continue;
    const line = stage > 0
      ? `The MathsMock account for ${org.name} runs until ${longDate(org.paidUntil)}. Renew it before then to keep everything working.`
      : stage === 0
        ? `The MathsMock account for ${org.name} ${left === 0 ? "ends today" : `ended on ${longDate(org.paidUntil)}`}. It keeps working as normal until ${longDate(graceEnds(org.paidUntil))}.`
        : `The MathsMock account for ${org.name} ended on ${longDate(org.paidUntil)}. You can still sign in and see every result, but publishing exams, adding students and practice are off until it is renewed.`;
    sent += await sendMails((await ownerEmails(c, org.id)).map((to) => ({ to, subject: stage > 0 ? "Your MathsMock account ends soon" : "Your MathsMock account has ended", lines: [line], action: billingPage() })));
  }
  return sent;
}
