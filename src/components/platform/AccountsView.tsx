import { Plus } from "lucide-react";
import { useState } from "react";

import { Track } from "@/components/motion";
import { ACCOUNT_STATES, formatDay, isNearlyFull, stateOf, type AccountState, type Change, type LinkOffer } from "@/components/platform/shared";
import { Dialog, Empty, Person } from "@/components/ui";
import { billingState } from "@/lib/billing";
import { plural } from "@/lib/exam";
import { KIND_LABEL, KINDS } from "@/lib/labels";
import { messageOf, request } from "@/lib/request";
import type { AccessRequest, OrganizationKind, OrganizationSummary, PlatformData, SignInLink } from "@/lib/types";

const STATE_TAG: Record<AccountState, string> = { Active: "tag-strong", Paused: "tag-weak", Ended: "tag-weak", Quiet: "", "Waiting for the owner": "tag-building" };
/** The end date as a date field needs it. */
const dayInLagos = (value: string | undefined): string => value ? new Date(new Date(value).getTime() + 3_600_000).toISOString().slice(0, 10) : "";
const SORTS = ["Newest", "Name", "Most students", "Recently active"] as const;
const ANY = "any";

export const Usage = ({ account }: { account: OrganizationSummary }) => (
  <span className={`usage ${isNearlyFull(account) ? "usage-full" : ""}`}>
    <span className="num">{account.students} of {account.studentLimit}</span>
    <Track percent={Math.min(100, (account.students / account.studentLimit) * 100)} />
  </span>
);

export default function AccountsView({ data, now, onCreate, onManage }: { data: PlatformData; now: number; onCreate: () => void; onManage: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState(ANY);
  const [state, setState] = useState(ANY);
  const [sort, setSort] = useState<(typeof SORTS)[number]>("Newest");
  const needle = search.trim().toLowerCase();
  const shown = data.organizations
    .filter((item) => kind === ANY || item.kind === kind)
    .filter((item) => state === ANY || stateOf(item, now) === state)
    .filter((item) => [item.name, item.code, ...item.owners.flatMap((owner) => [owner.name, owner.email])].join(" ").toLowerCase().includes(needle))
    .sort((first, second) => {
      if (sort === "Name") return first.name.localeCompare(second.name);
      if (sort === "Most students") return second.students - first.students;
      if (sort === "Recently active") return (second.lastActiveAt ?? "").localeCompare(first.lastActiveAt ?? "");
      return second.createdAt.localeCompare(first.createdAt);
    });
  return (
    <>
      <header className="page-head">
        <div><h1>Accounts</h1><p>Every school, tutorial centre and family on MathsMock. Each has its own private space.</p></div>
        <button className="btn btn-primary" onClick={onCreate} type="button"><Plus aria-hidden="true" size={20} /> New account</button>
      </header>
      <section className="panel panel-flush">
        {data.organizations.length > 0 && (
          <div className="toolbar">
            <input aria-label="Search accounts" className="input" onChange={(event) => setSearch(event.target.value)} placeholder="Search by account or owner" type="search" value={search} />
            <select aria-label="Type" className="input input-fit" onChange={(event) => setKind(event.target.value)} value={kind}><option value={ANY}>Every type</option>{KINDS.map((item) => <option key={item} value={item}>{KIND_LABEL[item]}</option>)}</select>
            <select aria-label="Status" className="input input-fit" onChange={(event) => setState(event.target.value)} value={state}><option value={ANY}>Any status</option>{ACCOUNT_STATES.map((item) => <option key={item}>{item}</option>)}</select>
            <select aria-label="Sort accounts" className="input input-fit" onChange={(event) => setSort(event.target.value as typeof sort)} value={sort}>{SORTS.map((item) => <option key={item}>{item}</option>)}</select>
          </div>
        )}
        {shown.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Account</th><th>Students</th><th>Teachers</th><th>Exams finished</th><th>Last active</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {shown.map((item) => (
                  <tr key={item.id}>
                    <td><Person detail={KIND_LABEL[item.kind]} name={item.name} /></td>
                    <td data-label="Students"><Usage account={item} /></td>
                    <td className="num" data-label="Teachers">{item.teachers}</td>
                    <td className="num" data-label="Exams finished">{item.finished}</td>
                    <td data-label="Last active">{item.lastActiveAt ? formatDay(item.lastActiveAt) : <span className="hint">Not yet</span>}</td>
                    <td data-label="Status"><span className={`tag ${STATE_TAG[stateOf(item, now)]}`}>{stateOf(item, now)}</span></td>
                    <td><button aria-label={`Manage ${item.name}`} className="btn btn-small btn-outline" onClick={() => onManage(item.id)} type="button">Manage</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : data.organizations.length
          ? <Empty title="No accounts here">Nothing matches this search and these filters.</Empty>
          : <Empty action={<button className="btn btn-primary" onClick={onCreate} type="button">New account</button>} title="No accounts yet">Create one for your first school, tutorial centre or family.</Empty>}
      </section>
    </>
  );
}

export function CreateAccount({ from, onChange, onClose, onLink }: { from?: AccessRequest; onChange: Change; onClose: () => void; onLink: (offer: LinkOffer) => void }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setSaving(true);
    try {
      const { emailed, token } = await onChange(() => request<SignInLink>("/api/platform/organizations", "POST", { ...values, studentLimit: Number(values.studentLimit), requestId: from?.id }));
      onLink({ person: String(values.ownerName), email: String(values.ownerEmail), organization: String(values.name), token, emailed, fresh: true });
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };
  return (
    <Dialog description="You’ll get a link to send to the owner, who sets their own password." onClose={onClose} title="New account">
      <form className="form" onSubmit={submit}>
        <div className="field"><label htmlFor="c-name">School, centre or family name</label><input className="input" defaultValue={from?.organization} id="c-name" maxLength={120} name="name" required /></div>
        <div className="form-pair">
          <div className="field"><label htmlFor="c-kind">Type</label><select className="input" defaultValue={from?.kind ?? ("school" satisfies OrganizationKind)} id="c-kind" name="kind">{KINDS.map((kind) => <option key={kind} value={kind}>{KIND_LABEL[kind]}</option>)}</select></div>
          <div className="field"><label htmlFor="c-limit">Student limit</label><input className="input" defaultValue={from?.students ?? 50} id="c-limit" max={20000} min={1} name="studentLimit" required type="number" /></div>
        </div>
        <div className="field"><label htmlFor="c-owner">Owner’s name</label><input className="input" defaultValue={from?.name} id="c-owner" maxLength={80} name="ownerName" required /></div>
        <div className="field"><label htmlFor="c-email">Owner’s email</label><input className="input" defaultValue={from?.email} id="c-email" maxLength={200} name="ownerEmail" required type="email" /></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="btn btn-outline" onClick={onClose} type="button">Cancel</button>
          <button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Creating…" : "Create account"}</button>
        </div>
      </form>
    </Dialog>
  );
}

export function ManageAccount({ account, earlier, now, onChange, onClose, onLink, onPeople }: {
  account: OrganizationSummary;
  /** Records from before accounts existed, while there are still some to move. */
  earlier: PlatformData["earlier"] | null;
  now: number;
  onChange: Change;
  onClose: () => void;
  onLink: (offer: LinkOffer) => void;
  onPeople: (kind: "teachers" | "students") => void;
}) {
  const [name, setName] = useState(account.name);
  const [limit, setLimit] = useState(String(account.studentLimit));
  const [until, setUntil] = useState(dayInLagos(account.paidUntil));
  const [typed, setTyped] = useState("");
  const [confirming, setConfirming] = useState<"pause" | "move" | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const url = `/api/platform/organizations/${account.id}`;
  const active = account.status === "active";
  const changed = name.trim() !== account.name || limit !== String(account.studentLimit) || until !== dayInLagos(account.paidUntil);
  const attempt = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (reason) {
      setError(messageOf(reason));
      setBusy(false);
      setConfirming(null);
    }
  };
  const run = (action: () => Promise<unknown>, done: string) => attempt(async () => { await onChange(action, done); onClose(); });
  const link = (owner: OrganizationSummary["owners"][number]) => attempt(async () => {
    const link = await request<SignInLink>(`/api/platform/teachers/${owner.id}/link`, "POST");
    onLink({ ...link, person: owner.name, email: owner.email, organization: account.name, fresh: owner.status === "invited" });
  });
  return (
    <Dialog description={`${KIND_LABEL[account.kind]}, since ${formatDay(account.createdAt)}. Student IDs start with ${account.code}.`} onClose={onClose} title={account.name} wide>
      <div className="form">
        <div className="student-summary">
          <dl>
            <div><dt>Students</dt><dd><Usage account={account} /></dd></div>
            <div><dt>Teachers</dt><dd className="num">{account.teachers}</dd></div>
            <div><dt>Exams set</dt><dd className="num">{account.exams}</dd></div>
            <div><dt>Exams finished</dt><dd className="num">{account.finished}</dd></div>
          </dl>
        </div>
        <div className="button-row">
          <button className="btn btn-outline" onClick={() => onPeople("teachers")} type="button">See teachers</button>
          <button className="btn btn-outline" onClick={() => onPeople("students")} type="button">See students</button>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <form className="form" onSubmit={(event) => { event.preventDefault(); void run(() => request(url, "PATCH", { name, studentLimit: Number(limit), ...(until === dayInLagos(account.paidUntil) ? {} : { paidUntil: until || null }) }), `${name.trim()} is up to date.`); }}>
          <div className="form-pair">
            <div className="field"><label htmlFor="m-name">Account name</label><input className="input" id="m-name" maxLength={120} onChange={(event) => setName(event.target.value)} required value={name} /></div>
            <div className="field"><label htmlFor="m-limit">Student limit</label><input className="input" id="m-limit" max={20000} min={1} onChange={(event) => setLimit(event.target.value)} required type="number" value={limit} /></div>
            <div className="field"><label htmlFor="m-until">Paid until</label><input className="input" id="m-until" onChange={(event) => setUntil(event.target.value)} type="date" value={until} /><small>{until ? account.paidUntil && ["grace", "ended"].includes(billingState(account, now)) ? "This has passed. New exams, students and practice stop a week after it." : "Invoices move this by themselves when they’re paid." : "Empty means no end date."}</small></div>
          </div>
          <div><button className="btn btn-primary" disabled={busy || !changed} type="submit">Save changes</button></div>
        </form>
        <section>
          <h3>{account.owners.length === 1 ? "Owner" : "Owners"}</h3>
          <ul className="rows rows-inset">
            {account.owners.map((owner) => (
              <li className="row row-wrap" key={owner.id}>
                <span className="row-main"><Person detail={`${owner.email}${owner.status === "invited" ? " · hasn’t signed in yet" : ""}`} name={owner.name} /></span>
                <button className="btn btn-small btn-outline" disabled={busy} onClick={() => void link(owner)} type="button">New sign-in link</button>
              </li>
            ))}
          </ul>
        </section>
        {earlier && (
          <section className="form-section">
            <h3>Move earlier records here</h3>
            <p>Gives {account.name} the {plural(earlier.attempts, "exam")}, {plural(earlier.students, "student")} and {plural(earlier.questions, "added question")} from before accounts existed. Students with the same name become one student. This can’t be undone.</p>
            <button className="btn btn-outline" disabled={busy} onClick={() => confirming === "move" ? void run(() => request(`${url}/import`, "POST"), `Earlier records now belong to ${account.name}.`) : setConfirming("move")} type="button">{confirming === "move" ? `Yes, move them to ${account.name}` : "Move earlier records"}</button>
          </section>
        )}
        <section className="form-section">
          <h3>{active ? "Pause this account" : "Turn this account back on"}</h3>
          <p>{active ? "Everyone is signed out and nobody can sign in, including students in the middle of an exam. Nothing is deleted." : "Teachers and students can sign in again, with everything as they left it."}</p>
          <button
            className={`btn ${active ? "btn-danger" : "btn-outline"}`}
            disabled={busy}
            onClick={() => active && confirming !== "pause" ? setConfirming("pause") : void run(() => request(url, "PATCH", { status: active ? "suspended" : "active" }), `${account.name} is ${active ? "paused" : "active again"}.`)}
            type="button"
          >{active ? confirming === "pause" ? `Yes, pause ${account.name}` : "Pause account" : "Turn back on"}</button>
        </section>
        {!active && (
          <form className="form-section" onSubmit={(event) => { event.preventDefault(); void run(() => request(url, "DELETE", { name: typed }), `${account.name} has been deleted.`); }}>
            <h3>Delete this account for good</h3>
            <p>Deletes its {plural(account.students, "student")}, teachers, classes, exams, questions, pictures and results. Invoices are kept for your records. This can’t be undone.</p>
            <div className="field"><label htmlFor="m-delete">Type {account.name} to confirm</label><input autoComplete="off" className="input" id="m-delete" onChange={(event) => setTyped(event.target.value)} value={typed} /></div>
            <button className="btn btn-danger" disabled={busy || typed !== account.name} type="submit">Delete for good</button>
          </form>
        )}
      </div>
    </Dialog>
  );
}
