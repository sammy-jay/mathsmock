import { CreditCard } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useState } from "react";

import InvoiceDialog, { invoiceDay, InvoiceStatus } from "@/components/InvoiceDialog";
import type { Save, StaffTab } from "@/components/staff/shared";
import { Empty, Skeleton } from "@/components/ui";
import { billingState, formatNaira, graceEnds, monthsLabel, planPrice } from "@/lib/billing";
import { plural } from "@/lib/exam";
import { messageOf, request } from "@/lib/request";
import type { BillingData, DashboardData, Invoice } from "@/lib/types";

/** Tells the people who can do something about it that the account is ending, and everyone once it has. */
export function BillingNotice({ data, now, onTab }: { data: DashboardData; now: number; onTab: (tab: StaffTab) => void }) {
  const { paidUntil } = data.organization;
  const state = billingState(data.organization, now);
  const isOwner = data.me.role === "owner";
  if (!paidUntil || state === "open" || state === "paid" || (state !== "ended" && !isOwner)) return null;
  const text = state === "ending" ? `Your account runs until ${invoiceDay(paidUntil)}.`
    : state === "grace" ? `Your account ended on ${invoiceDay(paidUntil)}. Everything keeps working until ${invoiceDay(graceEnds(paidUntil))}.`
      : `This account ended on ${invoiceDay(paidUntil)}. Publishing exams, adding students and practice are off until it’s renewed. Exams already published still open, and every result is still here.`;
  return (
    <div className={`notice ${state === "ending" ? "" : "notice-error"}`} role="status">
      <span>{text}{!isOwner && " Ask an owner to renew it."}</span>
      {isOwner && <button className="btn btn-small btn-outline" onClick={() => onTab("billing")} type="button">Renew</button>}
    </div>
  );
}

export default function BillingView({ now, onSave }: { now: number; onSave: Save }) {
  const [billing, setBilling] = useState<BillingData | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [planId, setPlanId] = useState("");
  const [students, setStudents] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      setBilling(await request<BillingData>("/api/staff/billing"));
    } catch (reason) {
      setError(messageOf(reason));
    }
  }, []);
  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(first);
  }, [load]);

  if (!billing) return error ? <p className="form-error" role="alert">{error}</p> : <Skeleton label="Loading billing…" rows={4} />;
  const { activeStudents, bank, business, canPayOnline, invoices, paidUntil, plans, studentLimit } = billing;
  const state = billingState({ paidUntil }, now);
  const plan = plans.find((item) => item.id === planId) ?? plans[0];
  const wanted = students ?? Math.max(activeStudents, 1);
  const covered = plan ? Math.max(wanted, plan.minimumStudents) : wanted;
  const open = invoices.find((invoice) => invoice.id === openId);
  const contact = [business.email, business.phone].filter(Boolean).join(" or ");

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (reason) {
      setError(messageOf(reason));
    }
    setBusy(false);
  };
  const choose = (event: React.FormEvent) => {
    event.preventDefault();
    void run(async () => {
      const { invoice } = await onSave(() => request<{ invoice: Invoice }>("/api/staff/billing/invoices", "POST", { planId: plan.id, students: covered }));
      await load();
      setOpenId(invoice.id);
    });
  };
  const pay = (invoice: Invoice) => run(async () => {
    const { url } = await request<{ url: string }>("/api/staff/billing/pay", "POST", { invoiceId: invoice.id });
    window.location.assign(url);
  });

  return (
    <>
      <header className="page-head"><div><h1>Billing</h1><p>{
        !paidUntil ? "Your account has no end date."
          : state === "grace" || state === "ended" ? `Your account ended on ${invoiceDay(paidUntil)}.` : `Your account runs until ${invoiceDay(paidUntil)}.`
      } {activeStudents} of {plural(studentLimit, "student place")} used.</p></div></header>
      {error && <p className="form-error" role="alert" style={{ marginBottom: 16 }}>{error}</p>}
      <div className="stack">
        {plan ? (
          <form className="panel form" onSubmit={choose}>
            <div><h2>{paidUntil ? "Renew or change your plan" : "Choose a plan"}</h2><p className="hint">{paidUntil && state !== "ended" && state !== "grace" ? "The new time is added to the end of what you have now." : "Your time starts when the payment arrives."}</p></div>
            <fieldset>
              <legend>Plan</legend>
              <div className="choices">
                {plans.map((item) => (
                  <label className="choice" key={item.id}>
                    <input checked={plan.id === item.id} name="plan" onChange={() => setPlanId(item.id)} type="radio" />
                    <span><strong>{item.name}</strong><small>{formatNaira(item.pricePerStudent)} a student for {monthsLabel(item.months)}</small>{item.minimumStudents > 1 && <small>From {item.minimumStudents} students</small>}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="field">
              <label htmlFor="b-students">Student places</label>
              <input className="input input-short" id="b-students" max={20000} min={Math.max(1, activeStudents)} onChange={(event) => setStudents(event.target.valueAsNumber || 0)} required type="number" value={wanted || ""} />
              <small>{covered > wanted ? `This plan covers at least ${plan.minimumStudents} students.` : `You have ${plural(activeStudents, "student")} now.`}{covered < studentLimit && ` Your limit goes down from ${studentLimit} to ${covered} when this is paid.`}</small>
            </div>
            <p className="billing-total">Total <strong className="num">{formatNaira(planPrice(plan, covered))}</strong> <span>for {plural(covered, "student")}, {monthsLabel(plan.months)}</span></p>
            <div><button className="btn btn-primary" disabled={busy || !wanted} type="submit">{busy ? "One moment…" : "Continue to payment"}</button></div>
          </form>
        ) : (
          <section className="panel"><h2>Changing your plan</h2><p>{contact ? <>Contact MathsMock to renew or add places: {contact}.</> : "Contact MathsMock to renew or add places."}</p></section>
        )}
        <section className="panel panel-flush">
          <div className="panel-pad"><h2>Invoices and receipts</h2></div>
          {invoices.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Invoice</th><th>Amount</th><th>Made on</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>{invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td><strong className="num">{invoice.number}</strong><small className="cell-note">{invoice.description}</small></td>
                    <td className="num" data-label="Amount">{formatNaira(invoice.amount)}</td>
                    <td data-label="Made on">{invoiceDay(invoice.createdAt)}</td>
                    <td data-label="Status"><InvoiceStatus invoice={invoice} now={now} /></td>
                    <td><button aria-label={`Open ${invoice.number}`} className={`btn btn-small ${invoice.status === "due" ? "btn-primary" : "btn-outline"}`} onClick={() => setOpenId(invoice.id)} type="button">{invoice.status === "due" ? "Pay" : "Open"}</button></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <Empty title="No invoices yet">Invoices and receipts are kept here.</Empty>}
        </section>
      </div>
      <AnimatePresence>
        {open && (
          <InvoiceDialog bank={bank} business={business} invoice={open} onClose={() => { setOpenId(null); setError(""); }}>
            {open.status === "due" && canPayOnline && <button className="btn btn-primary" disabled={busy} onClick={() => void pay(open)} type="button"><CreditCard aria-hidden="true" size={18} /> {busy ? "Opening Paystack…" : `Pay ${formatNaira(open.amount)} online`}</button>}
            {open.status === "due" && !canPayOnline && !bank.accountNumber && <p>{contact ? `Contact MathsMock to pay: ${contact}.` : "Contact MathsMock to pay this invoice."}</p>}
            {error && <p className="form-error" role="alert">{error}</p>}
          </InvoiceDialog>
        )}
      </AnimatePresence>
    </>
  );
}
