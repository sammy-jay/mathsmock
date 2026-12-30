import { randomUUID } from "node:crypto";

import type { Collections } from "@/lib/server/collections";
import { badRequest, email, integer, text } from "@/lib/server/http";
import type { BankAccount, Business, Money, Plan, PlatformSettings } from "@/lib/types";

const NO_BUSINESS: Business = { name: "", email: "", phone: "", address: "" };
const NO_BANK: BankAccount = { bank: "", accountName: "", accountNumber: "" };
const MAX_PLANS = 12;
const WEEKS = 8;
const WEEK_MS = 7 * 86_400_000;
const MONTHS = 12;
const TIME_ZONE = "Africa/Lagos";

/** Practice and set exams that were handed in and still count. */
export const FINISHED = { status: "completed", orgId: { $exists: true }, voided: { $ne: true } };

export const weekStarts = (now: number): string[] => Array.from({ length: WEEKS }, (_, index) => new Date(now - (WEEKS - index) * WEEK_MS).toISOString());

/** Exams finished by each account in each week. The first week is number 1. */
export function finishedByWeek(c: Collections, starts: string[], orgId?: string) {
  return c.attempts.aggregate<{ _id: { orgId: string; week: number }; count: number }>([
    { $match: { ...FINISHED, ...(orgId ? { orgId } : {}), createdAt: { $gte: starts[0] } } },
    // The number of week starts already passed says which week an exam belongs to.
    { $group: { _id: { orgId: "$orgId", week: { $size: { $filter: { input: starts, cond: { $gte: ["$createdAt", "$$this"] } } } } }, count: { $sum: 1 } } },
  ]).toArray();
}

/** What has come in and what is still owed, across every invoice. */
export async function moneyTotals(c: Collections, now: number): Promise<Money> {
  const [year, month] = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit" }).format(now).split("-").map(Number);
  // Lagos is an hour ahead of UTC all year.
  const months = Array.from({ length: MONTHS }, (_, index) => new Date(Date.UTC(year, month - MONTHS + index, 1) - 3_600_000).toISOString());
  const total = { amount: { $sum: "$amount" }, invoices: { $sum: 1 } };
  const [paid, owed] = await Promise.all([
    c.invoices.aggregate<{ _id: string; amount: number; invoices: number }>([
      { $match: { status: "paid", paidAt: { $gte: months[0] } } },
      { $group: { _id: { $dateToString: { date: { $toDate: "$paidAt" }, format: "%Y-%m", timezone: TIME_ZONE } }, ...total } },
    ]).toArray(),
    c.invoices.aggregate<{ _id: boolean; amount: number; invoices: number }>([
      { $match: { status: "due" } },
      { $group: { _id: { $lt: ["$dueAt", new Date(now).toISOString()] }, ...total } },
    ]).toArray(),
  ]);
  const late = owed.find((row) => row._id);
  return {
    months: months.map((from) => {
      const key = new Date(new Date(from).getTime() + 3_600_000).toISOString().slice(0, 7);
      const row = paid.find((item) => item._id === key);
      return { from, received: row?.amount ?? 0, invoices: row?.invoices ?? 0 };
    }),
    due: { amount: owed.reduce((sum, row) => sum + row.amount, 0), invoices: owed.reduce((sum, row) => sum + row.invoices, 0) },
    overdue: { amount: late?.amount ?? 0, invoices: late?.invoices ?? 0 },
  };
}

export async function platformSettings(c: Collections): Promise<PlatformSettings> {
  const stored = await c.platform.findOne({ id: "settings" }, { projection: { _id: 0 } });
  return { business: { ...NO_BUSINESS, ...stored?.business }, bank: { ...NO_BANK, ...stored?.bank }, plans: stored?.plans ?? [] };
}

const part = (value: unknown): Record<string, unknown> => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw badRequest("These settings are invalid.");
  return value as Record<string, unknown>;
};

export function readBusiness(value: unknown): Business {
  const body = part(value);
  return {
    name: text(body.name, "Business name", 120, { optional: true }),
    email: body.email ? email(body.email) : "",
    phone: text(body.phone, "Phone number", 40, { optional: true }),
    address: text(body.address, "Address", 300, { optional: true }),
  };
}

export function readBank(value: unknown): BankAccount {
  const body = part(value);
  const bank = {
    bank: text(body.bank, "Bank", 80, { optional: true }),
    accountName: text(body.accountName, "Account name", 120, { optional: true }),
    accountNumber: text(body.accountNumber, "Account number", 20, { optional: true }).replace(/\s/g, ""),
  };
  // Half a set of details would send a customer's money nowhere.
  if (Object.values(bank).some(Boolean) && !Object.values(bank).every(Boolean)) throw badRequest("Give the bank, account name and account number, or leave all three empty.");
  if (bank.accountNumber && !/^\d{10}$/.test(bank.accountNumber)) throw badRequest("The account number must have 10 digits.");
  return bank;
}

export function readPlans(value: unknown): Plan[] {
  if (!Array.isArray(value) || value.length > MAX_PLANS) throw badRequest(`Set up to ${MAX_PLANS} plans.`);
  const plans = value.map((item): Plan => {
    const plan = part(item);
    return {
      id: typeof plan.id === "string" && /^[\w-]{1,60}$/.test(plan.id) ? plan.id : randomUUID(),
      name: text(plan.name, "Plan name", 60),
      months: integer(plan.months, "Months", 1, 36),
      pricePerStudent: integer(plan.pricePerStudent, "Price for each student", 100, 100_000_000),
      minimumStudents: integer(plan.minimumStudents, "Fewest students", 1, 20_000),
    };
  });
  if (new Set(plans.map((plan) => plan.name.toLowerCase())).size !== plans.length) throw badRequest("Give each plan a different name.");
  return plans;
}
