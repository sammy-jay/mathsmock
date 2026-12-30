import { ArrowLeft, ChevronRight, Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

import { InvoiceStatus } from "@/components/InvoiceDialog";
import { Count } from "@/components/motion";
import { ManageInvoice, NewInvoice } from "@/components/platform/BillingView";
import { WeekChart } from "@/components/platform/charts";
import ContactLinks from "@/components/platform/ContactLinks";
import { useFetched } from "@/components/platform/people";
import { formatDay, isNearlyFull, STATE_TAG, stateOf, type Change, type LinkOffer, type PeopleKind } from "@/components/platform/shared";
import { ManageTeacher } from "@/components/platform/TeachersView";
import { Empty, Person, Skeleton } from "@/components/ui";
import { billingState, formatNaira } from "@/lib/billing";
import { plural } from "@/lib/exam";
import { KIND_LABEL, KINDS, teamLabel } from "@/lib/labels";
import { messageOf, request } from "@/lib/request";
import type { AccountDetail, Invoice, OrganizationSummary, PlatformData, PlatformTeacher, SignInLink } from "@/lib/types";

/** The end date as a date field needs it. */
const dayInLagos = (value: string | undefined): string => value ? new Date(new Date(value).getTime() + 3_600_000).toISOString().slice(0, 10) : "";
const SHOWN = 6;

type Open = { name: "invoice"; invoice: Invoice } | { name: "new-invoice" } | { name: "teacher"; person: PlatformTeacher } | null;

export default function AccountPage({ data, id, now, onAccounts, onChange, onLink, onPeople, onSignedOut, version }: {
  data: PlatformData;
  id: string;
  now: number;
  onAccounts: () => void;
  onChange: Change;
  onLink: (offer: LinkOffer) => void;
  onPeople: (kind: PeopleKind, org: string) => void;
  onSignedOut: () => void;
  version: number;
}) {
  const [open, setOpen] = useState<Open>(null);
  const { error, found: detail } = useFetched<AccountDetail>(`/api/platform/organizations/${id}`, version, onSignedOut);
  const account = data.organizations.find((item) => item.id === id);
  const back = <button className="link back" onClick={onAccounts} type="button"><ArrowLeft aria-hidden="true" size={18} /> All accounts</button>;
  if (!account) return <>{back}<section className="panel"><Empty title="This account isn’t here any more">It may have been deleted.</Empty></section></>;

  const state = stateOf(account, now);
  const billing = billingState(account, now);
  const family = account.kind === "family";
  const team = teamLabel(account.kind);
  const over = billing === "grace" || billing === "ended";
  const signIn = detail && [
    detail.withoutPin && `${plural(detail.withoutPin, "student")} ${detail.withoutPin === 1 ? "needs" : "need"} a PIN`,
    detail.neverSignedIn && `${detail.withoutPin ? detail.neverSignedIn : plural(detail.neverSignedIn, "student")} ${detail.neverSignedIn === 1 ? "has" : "have"} never signed in`,
  ].filter(Boolean).join(", ");

  return (
    <>
      {back}
      <header className="page-head">
        <div>
          <h1>{account.name}</h1>
          <p><span className={`tag ${STATE_TAG[state]}`}>{state}</span> {KIND_LABEL[account.kind]} since {formatDay(account.createdAt)}. Student IDs start with {account.code}.</p>
        </div>
        <div className="button-row">
          <button className="btn btn-outline" onClick={() => onPeople("students", account.id)} type="button">See students</button>
          <button className="btn btn-primary" onClick={() => setOpen({ name: "new-invoice" })} type="button"><Plus aria-hidden="true" size={20} /> New invoice</button>
        </div>
      </header>
      <div className="stats">
        <button className="stat" onClick={() => onPeople("students", account.id)} type="button"><span>Students</span><strong className="num"><Count value={account.students} /></strong><small className={isNearlyFull(account) ? "down" : ""}>of {plural(account.studentLimit, "place")}</small></button>
        <div className="stat"><span>{team.many}</span><strong className="num"><Count value={account.teachers} /></strong><small>{plural(account.exams, "exam")} set</small></div>
        <div className="stat"><span>Exams finished</span><strong className="num"><Count value={account.finished} /></strong><small>{account.lastActiveAt ? `Last active ${formatDay(account.lastActiveAt)}` : "Not used yet"}</small></div>
        <div className="stat"><span>{over ? "Ended" : "Paid until"}</span><strong className="stat-date">{account.paidUntil ? formatDay(account.paidUntil) : "No end date"}</strong><small className={over ? "down" : ""}>{billing === "grace" ? "Still working for a few days" : billing === "ended" ? "New exams and practice are off" : billing === "ending" ? "Ends soon" : account.paidUntil ? "Paid up" : "Set one, or make an invoice"}</small></div>
      </div>
      <div className="account">
        <div className="account-side">
          <Contact account={account} onChange={onChange} onLink={onLink} />
          {detail && <Notes key={detail.notes ?? ""} notes={detail.notes ?? ""} onChange={onChange} url={`/api/platform/organizations/${account.id}`} />}
        </div>
        <div className="account-main">
          {error && <p className="panel form-error" role="alert">{error}</p>}
          {!detail ? !error && <section className="panel"><Skeleton label="Loading this account…" rows={5} /></section> : (
            <>
              <section className="panel">
                <div className="panel-head"><h2>Exams finished each week</h2>{signIn && <p>{signIn}</p>}</div>
                {account.finishedLately ? <WeekChart height={140} weeks={detail.weeks} /> : <p className="hint">None in the last eight weeks.</p>}
              </section>
              <section className="panel">
                <div className="panel-head"><h2>Payments</h2>{detail.invoices.length > 0 && <p>{formatNaira(detail.invoices.reduce((sum, item) => sum + (item.status === "paid" ? item.amount : 0), 0))} paid so far</p>}</div>
                {detail.invoices.length ? (
                  <ul className="rows rows-inset">
                    {detail.invoices.map((invoice) => (
                      <li key={invoice.id}><button aria-label={`Open ${invoice.number}`} className="row" onClick={() => setOpen({ name: "invoice", invoice })} type="button">
                        <span className="row-main"><strong className="num">{formatNaira(invoice.amount)}</strong><small>{invoice.number} · {invoice.description}</small></span>
                        <InvoiceStatus invoice={invoice} now={now} /><ChevronRight aria-hidden="true" size={19} />
                      </button></li>
                    ))}
                  </ul>
                ) : <p className="hint">No invoices yet.</p>}
              </section>
              <section className="panel">
                <div className="panel-head"><h2>{team.many}</h2>{!family && <button className="link" onClick={() => onPeople("teachers", account.id)} type="button">{detail.teachers.length > SHOWN ? `See all ${detail.teachers.length}` : "See on the Teachers page"}</button>}</div>
                <ul className="rows rows-inset">
                  {detail.teachers.slice(0, family ? undefined : SHOWN).map((person) => (
                    <li key={person.id}><button aria-label={`Manage ${person.name}`} className="row" onClick={() => setOpen({ name: "teacher", person })} type="button">
                      <span className="row-main"><Person detail={[person.role === "owner" && "Owner", person.classes.join(", ") || "No classes"].filter(Boolean).join(" · ")} name={person.name} /></span>
                      {person.status === "invited" ? <span className="tag tag-building">Not signed in yet</span> : person.lastSeenAt && <span className="hint">{formatDay(person.lastSeenAt)}</span>}
                      <ChevronRight aria-hidden="true" size={19} />
                    </button></li>
                  ))}
                </ul>
              </section>
              <section className="panel">
                <div className="panel-head"><h2>Classes</h2></div>
                {detail.classes.length ? (
                  <ul className="class-list">
                    {detail.classes.map((item) => <li key={item.id}><strong>{item.name}</strong><span className="num">{plural(item.students, "student")}</span><small>{item.teachers.join(", ") || "No teacher yet"}</small></li>)}
                  </ul>
                ) : <p className="hint">No classes yet. {account.name} makes these.</p>}
              </section>
            </>
          )}
          {detail && <Settings account={account} earlier={data.earlier} key={[account.name, account.kind, account.studentLimit, account.paidUntil, account.phone].join("|")} now={now} onAccounts={onAccounts} onChange={onChange} />}
        </div>
      </div>
      <AnimatePresence>{open?.name === "invoice" && <ManageInvoice invoice={open.invoice} key={open.invoice.id} onChange={onChange} onClose={() => setOpen(null)} />}</AnimatePresence>
      <AnimatePresence>{open?.name === "new-invoice" && <NewInvoice accounts={[account]} email={data.email} onChange={onChange} onClose={() => setOpen(null)} plans={data.plans} />}</AnimatePresence>
      <AnimatePresence>{open?.name === "teacher" && <ManageTeacher key={open.person.id} onChange={onChange} onClose={() => setOpen(null)} onLink={(offer) => { setOpen(null); onLink(offer); }} person={open.person} />}</AnimatePresence>
    </>
  );
}

function Contact({ account, onChange, onLink }: { account: OrganizationSummary; onChange: Change; onLink: (offer: LinkOffer) => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const link = async (owner: OrganizationSummary["owners"][number]) => {
    setBusy(true);
    setError("");
    try {
      const made = await onChange(() => request<SignInLink>(`/api/platform/teachers/${owner.id}/link`, "POST"));
      onLink({ ...made, person: owner.name, email: owner.email, organization: account.name, fresh: owner.status === "invited" });
    } catch (reason) {
      setError(messageOf(reason));
    }
    setBusy(false);
  };
  return (
    <section className="panel">
      <div className="panel-head"><h2>{account.owners.length === 1 ? "Owner" : "Owners"}</h2></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <ul className="owners">
        {account.owners.map((owner, index) => (
          <li key={owner.id}>
            <Person detail={owner.email} name={owner.name} />
            {owner.status === "invited" && <span className="tag tag-building">Hasn’t signed in yet</span>}
            <ContactLinks email={owner.email} name={owner.name} phone={index ? undefined : account.phone} />
            <button aria-label={`New sign-in link for ${owner.name}`} className="btn btn-small btn-outline" disabled={busy} onClick={() => void link(owner)} type="button">New sign-in link</button>
          </li>
        ))}
      </ul>
      {!account.phone && <p className="hint">Add their phone number below, under Account settings, to call or WhatsApp them from here.</p>}
    </section>
  );
}

function Notes({ notes, onChange, url }: { notes: string; onChange: Change; url: string }) {
  const [text, setText] = useState(notes);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onChange(() => request(url, "PATCH", { notes: text }), "Notes saved.");
    } catch (reason) {
      setError(messageOf(reason));
    }
    setSaving(false);
  };
  return (
    <form className="panel form account-notes" onSubmit={(event) => void save(event)}>
      <div className="field"><label htmlFor="a-notes">Your notes</label><textarea className="input" id="a-notes" maxLength={4000} onChange={(event) => setText(event.target.value)} placeholder="Who you spoke to, what you agreed, when to call back" rows={5} value={text} /><small>Only you can see these.</small></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn-outline" disabled={saving || text.trim() === notes} type="submit">{saving ? "Saving…" : "Save notes"}</button>
    </form>
  );
}

function Settings({ account, earlier, now, onAccounts, onChange }: { account: OrganizationSummary; earlier: PlatformData["earlier"]; now: number; onAccounts: () => void; onChange: Change }) {
  const [until, setUntil] = useState(dayInLagos(account.paidUntil));
  const [typed, setTyped] = useState("");
  const [confirming, setConfirming] = useState<"pause" | "move" | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const url = `/api/platform/organizations/${account.id}`;
  const active = account.status === "active";
  const run = async (action: () => Promise<unknown>, done: string) => {
    setBusy(true);
    setError("");
    try {
      await onChange(action, done);
      return true;
    } catch (reason) {
      setError(messageOf(reason));
      return false;
    } finally {
      setBusy(false);
      setConfirming(null);
    }
  };
  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { kind, limit, name, phone } = Object.fromEntries(new FormData(event.currentTarget));
    void run(() => request(url, "PATCH", { kind, name, phone, studentLimit: Number(limit), ...(until === dayInLagos(account.paidUntil) ? {} : { paidUntil: until || null }) }), `${String(name).trim()} is up to date.`);
  };
  return (
    <section className="panel form">
      <h2>Account settings</h2>
      {error && <p className="form-error" role="alert">{error}</p>}
      <form className="form" onSubmit={save}>
        <div className="form-pair">
          <div className="field"><label htmlFor="m-name">Account name</label><input className="input" defaultValue={account.name} id="m-name" maxLength={120} name="name" required /></div>
          <div className="field"><label htmlFor="m-kind">Type</label><select className="input" defaultValue={account.kind} id="m-kind" name="kind">{KINDS.map((kind) => <option key={kind} value={kind}>{KIND_LABEL[kind]}</option>)}</select></div>
          <div className="field"><label htmlFor="m-phone">Owner’s phone number</label><input className="input" defaultValue={account.phone} id="m-phone" maxLength={40} name="phone" placeholder="0803 000 0000" type="tel" /></div>
          <div className="field"><label htmlFor="m-limit">Student limit</label><input className="input" defaultValue={account.studentLimit} id="m-limit" max={20000} min={1} name="limit" required type="number" /></div>
          <div className="field"><label htmlFor="m-until">Paid until</label><input className="input" id="m-until" onChange={(event) => setUntil(event.target.value)} type="date" value={until} /><small>{until ? account.paidUntil && ["grace", "ended"].includes(billingState(account, now)) ? "This has passed. New exams, students and practice stop a week after it." : "Invoices move this by themselves when they’re paid." : "Empty means no end date."}</small></div>
        </div>
        <div><button className="btn btn-primary" disabled={busy} type="submit">Save changes</button></div>
      </form>
      {(earlier.attempts > 0 || earlier.questions > 0) && (
        <div className="form-section">
          <h3>Move earlier records here</h3>
          <p>Gives {account.name} the {plural(earlier.attempts, "exam")}, {plural(earlier.students, "student")} and {plural(earlier.questions, "added question")} from before accounts existed. Students with the same name become one student. This can’t be undone.</p>
          <button className="btn btn-outline" disabled={busy} onClick={() => confirming === "move" ? void run(() => request(`${url}/import`, "POST"), `Earlier records now belong to ${account.name}.`) : setConfirming("move")} type="button">{confirming === "move" ? `Yes, move them to ${account.name}` : "Move earlier records"}</button>
        </div>
      )}
      <div className="form-section">
        <h3>{active ? "Pause this account" : "Turn this account back on"}</h3>
        <p>{active ? "Everyone is signed out and nobody can sign in, including students in the middle of an exam. Nothing is deleted." : "Teachers and students can sign in again, with everything as they left it."}</p>
        <button
          className={`btn ${active ? "btn-danger" : "btn-outline"}`}
          disabled={busy}
          onClick={() => active && confirming !== "pause" ? setConfirming("pause") : void run(() => request(url, "PATCH", { status: active ? "suspended" : "active" }), `${account.name} is ${active ? "paused" : "active again"}.`)}
          type="button"
        >{active ? confirming === "pause" ? `Yes, pause ${account.name}` : "Pause account" : "Turn back on"}</button>
      </div>
      {!active && (
        <form className="form-section" onSubmit={(event) => { event.preventDefault(); void run(async () => { await request(url, "DELETE", { name: typed }); onAccounts(); }, `${account.name} has been deleted.`); }}>
          <h3>Delete this account for good</h3>
          <p>Deletes its {plural(account.students, "student")}, teachers, classes, exams, questions, pictures and results. Invoices are kept for your records. This can’t be undone.</p>
          <div className="field"><label htmlFor="m-delete">Type {account.name} to confirm</label><input autoComplete="off" className="input" id="m-delete" onChange={(event) => setTyped(event.target.value)} value={typed} /></div>
          <button className="btn btn-danger" disabled={busy || typed !== account.name} type="submit">Delete for good</button>
        </form>
      )}
    </section>
  );
}
