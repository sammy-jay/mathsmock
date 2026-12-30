import { Plus, Trash2 } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

import { invoiceDay, InvoiceStatus, METHOD_LABEL } from "@/components/InvoiceDialog";
import { Count } from "@/components/motion";
import { type Change } from "@/components/platform/shared";
import { Dialog, Empty } from "@/components/ui";
import { formatNaira, monthsLabel, planPrice } from "@/lib/billing";
import { plural } from "@/lib/exam";
import { messageOf, request } from "@/lib/request";
import type { Invoice, OrganizationSummary, PlatformData, Plan } from "@/lib/types";

const SHOWN = 50;
const YEAR_MS = 365 * 86_400_000;
const FILTERS = { due: "To be paid", paid: "Paid", void: "Cancelled", all: "All invoices" } as const;
type Open = { name: "new"; orgId?: string } | { name: "invoice"; invoice: Invoice } | null;

export default function BillingView({ data, now, onChange }: { data: PlatformData; now: number; onChange: Change }) {
  const [open, setOpen] = useState<Open>(null);
  const [filter, setFilter] = useState<keyof typeof FILTERS>("due");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(SHOWN);
  const { invoices, organizations, plans } = data;
  const sum = (items: Invoice[]) => items.reduce((total, invoice) => total + invoice.amount, 0);
  const due = invoices.filter((invoice) => invoice.status === "due");
  const overdue = due.filter((invoice) => new Date(invoice.dueAt).getTime() < now);
  const paid = invoices.filter((invoice) => invoice.status === "paid" && invoice.paidAt && now - new Date(invoice.paidAt).getTime() < YEAR_MS);
  const needle = search.trim().toLowerCase();
  const shown = invoices.filter((invoice) => (filter === "all" || invoice.status === filter) && `${invoice.number} ${invoice.organization}`.toLowerCase().includes(needle));
  return (
    <>
      <header className="page-head">
        <div><h1>Billing</h1><p>What you charge, who has paid and what is still owed.</p></div>
        {organizations.length > 0 && <button className="btn btn-primary" onClick={() => setOpen({ name: "new" })} type="button"><Plus aria-hidden="true" size={20} /> New invoice</button>}
      </header>
      <div className="stats">
        <div className="stat"><span>Paid in the last 12 months</span><strong className="num stat-money">{formatNaira(sum(paid))}</strong><small>{plural(paid.length, "invoice")}</small></div>
        <div className="stat"><span>To be paid</span><strong className="num stat-money">{formatNaira(sum(due))}</strong><small>{plural(due.length, "invoice")}</small></div>
        <div className="stat"><span>Overdue</span><strong className="num"><Count value={overdue.length} /></strong><small>{overdue.length ? formatNaira(sum(overdue)) : "Nobody is late"}</small></div>
      </div>
      <div className="stack">
        <section className="panel panel-flush">
          <div className="toolbar">
            <input aria-label="Search invoices" className="input" onChange={(event) => setSearch(event.target.value)} placeholder="Search by account or invoice number" type="search" value={search} />
            <select aria-label="Status" className="input input-fit" onChange={(event) => { setFilter(event.target.value as typeof filter); setLimit(SHOWN); }} value={filter}>{Object.entries(FILTERS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          </div>
          {shown.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Invoice</th><th>Account</th><th>Amount</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>{shown.slice(0, limit).map((invoice) => (
                  <tr key={invoice.id}>
                    <td><strong className="num">{invoice.number}</strong><small className="cell-note">{invoice.description}</small></td>
                    <td data-label="Account">{invoice.organization}</td>
                    <td className="num" data-label="Amount">{formatNaira(invoice.amount)}</td>
                    <td data-label="Status"><InvoiceStatus invoice={invoice} now={now} /></td>
                    <td><button aria-label={`Open ${invoice.number}`} className="btn btn-small btn-outline" onClick={() => setOpen({ name: "invoice", invoice })} type="button">Open</button></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <Empty title={!invoices.length ? "No invoices yet" : filter === "due" && !needle ? "Nothing left to be paid" : "No invoices here"}>{invoices.length ? filter === "due" && !needle ? "Choose “All invoices” to see the earlier ones." : "Nothing matches this search and status." : "They appear when an owner chooses a plan, or when you make one."}</Empty>}
          {shown.length > limit && <div className="more"><button className="btn btn-outline" onClick={() => setLimit(limit + SHOWN)} type="button">Show more ({shown.length - limit} left)</button></div>}
        </section>
        <PlansForm key={plans.map((plan) => plan.id).join()} onChange={onChange} plans={plans} />
      </div>
      <AnimatePresence>{open?.name === "new" && <NewInvoice accounts={organizations} email={data.email} onChange={onChange} onClose={() => setOpen(null)} plans={plans} />}</AnimatePresence>
      <AnimatePresence>{open?.name === "invoice" && <ManageInvoice invoice={open.invoice} key={open.invoice.id} onChange={onChange} onClose={() => setOpen(null)} />}</AnimatePresence>
    </>
  );
}

type Draft = { id: string; name: string; months: string; price: string; minimum: string };
const draftOf = ({ id, minimumStudents, months, name, pricePerStudent }: Plan): Draft =>
  ({ id, name, months: String(months), price: String(pricePerStudent / 100), minimum: String(minimumStudents) });

function PlansForm({ onChange, plans }: { onChange: Change; plans: Plan[] }) {
  const [drafts, setDrafts] = useState(plans.map(draftOf));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const changed = JSON.stringify(drafts) !== JSON.stringify(plans.map(draftOf));
  const set = (id: string, next: Partial<Draft>) => setDrafts(drafts.map((draft) => draft.id === id ? { ...draft, ...next } : draft));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const next = drafts.map((draft) => ({ id: draft.id, name: draft.name, months: Number(draft.months), pricePerStudent: Math.round(Number(draft.price) * 100), minimumStudents: Number(draft.minimum) }));
      await onChange(() => request("/api/platform/settings", "PATCH", { plans: next }), "Plans saved.");
    } catch (reason) {
      setError(messageOf(reason));
    }
    setSaving(false);
  };
  return (
    <form className="panel form" onSubmit={(event) => void submit(event)}>
      <div><h2>Your plans</h2><p className="hint">Owners choose from these on their Billing page. With none here, they’re asked to contact you. Changing a plan doesn’t change invoices already made.</p></div>
      {drafts.map((draft, index) => (
        <fieldset className="plan-row" key={draft.id}>
          <legend className="sr-only">Plan {index + 1}</legend>
          <div className="field"><label htmlFor={`plan-name-${index}`}>Name</label><input className="input" id={`plan-name-${index}`} maxLength={60} onChange={(event) => set(draft.id, { name: event.target.value })} placeholder="One term" required value={draft.name} /></div>
          <div className="field"><label htmlFor={`plan-months-${index}`}>Months</label><input className="input" id={`plan-months-${index}`} max={36} min={1} onChange={(event) => set(draft.id, { months: event.target.value })} required type="number" value={draft.months} /></div>
          <div className="field"><label htmlFor={`plan-price-${index}`}>₦ for each student</label><input className="input" id={`plan-price-${index}`} min={1} onChange={(event) => set(draft.id, { price: event.target.value })} required step="0.01" type="number" value={draft.price} /></div>
          <div className="field"><label htmlFor={`plan-minimum-${index}`}>Fewest students</label><input className="input" id={`plan-minimum-${index}`} max={20000} min={1} onChange={(event) => set(draft.id, { minimum: event.target.value })} required type="number" value={draft.minimum} /></div>
          <button aria-label={`Remove plan ${index + 1}`} className="btn-icon" onClick={() => setDrafts(drafts.filter((item) => item.id !== draft.id))} type="button"><Trash2 aria-hidden="true" size={20} /></button>
        </fieldset>
      ))}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="button-row">
        <button className="btn btn-outline" onClick={() => setDrafts([...drafts, { id: crypto.randomUUID(), name: "", months: "3", price: "", minimum: "1" }])} type="button"><Plus aria-hidden="true" size={18} /> Add a plan</button>
        <button className="btn btn-primary" disabled={saving || !changed} type="submit">{saving ? "Saving…" : "Save plans"}</button>
      </div>
    </form>
  );
}

const CUSTOM = "custom";

function NewInvoice({ accounts, email, onChange, onClose, plans }: { accounts: OrganizationSummary[]; email: boolean; onChange: Change; onClose: () => void; plans: Plan[] }) {
  const [orgId, setOrgId] = useState(accounts[0].id);
  const account = accounts.find((item) => item.id === orgId) ?? accounts[0];
  const [planId, setPlanId] = useState(plans[0]?.id ?? CUSTOM);
  const plan = plans.find((item) => item.id === planId);
  const [students, setStudents] = useState(String(Math.max(accounts[0].students, 1)));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError("");
    try {
      const body = plan
        ? { orgId, planId, students: Number(students) }
        : { orgId, students: Number(values.students), months: Number(values.months), description: values.description, amount: Math.round(Number(values.amount) * 100) };
      await onChange(() => request("/api/platform/invoices", "POST", body), `Invoice made for ${account.name}.${email ? " Its owners have been emailed." : ""}`);
      onClose();
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };
  return (
    <Dialog description={email ? "It goes on their Billing page, and to the owners by email." : "It goes on their Billing page, where owners can see how to pay."} onClose={onClose} title="New invoice">
      <form className="form" onSubmit={(event) => void submit(event)}>
        <div className="field"><label htmlFor="i-org">Account</label><select className="input" id="i-org" onChange={(event) => {
          setOrgId(event.target.value);
          setStudents(String(Math.max(accounts.find((item) => item.id === event.target.value)?.students ?? 1, 1)));
        }} value={orgId}>{accounts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
        <div className="field"><label htmlFor="i-plan">For</label><select className="input" id="i-plan" onChange={(event) => setPlanId(event.target.value)} value={planId}>{plans.map((item) => <option key={item.id} value={item.id}>{item.name}, {formatNaira(item.pricePerStudent)} a student for {monthsLabel(item.months)}</option>)}<option value={CUSTOM}>Another amount</option></select></div>
        {plan ? (
          <div className="field"><label htmlFor="i-students">Student places</label><input className="input input-short" id="i-students" max={20000} min={plan.minimumStudents} onChange={(event) => setStudents(event.target.value)} required type="number" value={students} /><small>{plural(account.students, "student")} enrolled now. Total {formatNaira(planPrice(plan, Number(students) || 0))}.</small></div>
        ) : (
          <>
            <div className="field"><label htmlFor="i-description">What it’s for</label><input className="input" id="i-description" maxLength={200} name="description" placeholder="20 extra student places" required /></div>
            <div className="form-pair">
              <div className="field"><label htmlFor="i-amount">Amount in ₦</label><input className="input" id="i-amount" min={1} name="amount" required step="0.01" type="number" /></div>
              <div className="field"><label htmlFor="i-months">Months it adds</label><input className="input" defaultValue={0} id="i-months" max={36} min={0} name="months" required type="number" /></div>
              <div className="field"><label htmlFor="i-limit">New student limit</label><input className="input" defaultValue={0} id="i-limit" max={20000} min={0} name="students" required type="number" /><small>0 leaves it at {account.studentLimit}.</small></div>
            </div>
          </>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions"><button className="btn btn-outline" onClick={onClose} type="button">Cancel</button><button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Making it…" : "Make invoice"}</button></div>
      </form>
    </Dialog>
  );
}

function ManageInvoice({ invoice, onChange, onClose }: { invoice: Invoice; onChange: Change; onClose: () => void }) {
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (body: object, done: string) => {
    setBusy(true);
    setError("");
    try {
      await onChange(() => request(`/api/platform/invoices/${invoice.id}`, "PATCH", body), done);
      onClose();
    } catch (reason) {
      setError(messageOf(reason));
      setBusy(false);
    }
  };
  return (
    <Dialog description={`${invoice.organization} · made ${invoiceDay(invoice.createdAt)}${invoice.selfServed ? " by its owner" : ""}`} onClose={onClose} title={`${invoice.number}, ${formatNaira(invoice.amount)}`} wide>
      <div className="form">
        <dl className="invoice-facts">
          <div><dt>For</dt><dd>{invoice.description}</dd></div>
          <div><dt>When it’s paid</dt><dd>{[invoice.months && `${monthsLabel(invoice.months)} added`, invoice.students && `student limit becomes ${invoice.students}`].filter(Boolean).join(", ") || "Nothing on the account changes"}</dd></div>
          {invoice.status === "paid" ? (
            <>
              <div><dt>Paid on</dt><dd>{invoiceDay(invoice.paidAt ?? invoice.createdAt)}</dd></div>
              <div><dt>Paid by</dt><dd>{METHOD_LABEL[invoice.method ?? "other"]}{invoice.reference && `, ${invoice.reference}`}</dd></div>
            </>
          ) : <div><dt>{invoice.status === "void" ? "Status" : "Pay by"}</dt><dd>{invoice.status === "void" ? "Cancelled" : invoiceDay(invoice.dueAt)}</dd></div>}
        </dl>
        {error && <p className="form-error" role="alert">{error}</p>}
        {invoice.status !== "paid" && (
          <form className="form-section form" onSubmit={(event) => {
            event.preventDefault();
            void run({ status: "paid", ...Object.fromEntries(new FormData(event.currentTarget)) }, `${invoice.number} is paid. ${invoice.organization} is up to date.`);
          }}>
            <div><h3>Record a payment</h3><p>For money that reached you outside Paystack. Paystack payments are recorded by themselves.</p></div>
            <div className="form-pair">
              <div className="field"><label htmlFor="r-method">How it was paid</label><select className="input" id="r-method" name="method"><option value="transfer">Bank transfer</option><option value="cash">Cash</option><option value="other">Another way</option></select></div>
              <div className="field"><label htmlFor="r-reference">Reference (optional)</label><input className="input" id="r-reference" maxLength={120} name="reference" /></div>
            </div>
            <div><button className="btn btn-primary" disabled={busy} type="submit">Mark as paid</button></div>
          </form>
        )}
        {invoice.status === "due" && (
          <section className="form-section">
            <h3>Cancel this invoice</h3>
            <p>It disappears from their Billing page. You can still find it here.</p>
            <button className="btn btn-danger" disabled={busy} onClick={() => cancelling ? void run({ status: "void" }, `${invoice.number} is cancelled.`) : setCancelling(true)} type="button">{cancelling ? `Yes, cancel ${invoice.number}` : "Cancel invoice"}</button>
          </section>
        )}
      </div>
    </Dialog>
  );
}
