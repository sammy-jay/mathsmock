import { Plus } from "lucide-react";
import { useState } from "react";

import { Track } from "@/components/motion";
import { ACCOUNT_STATES, formatDay, isNearlyFull, STATE_TAG, stateOf, type Change, type KindFilter, type LinkOffer } from "@/components/platform/shared";
import { Dialog, Empty, Person, ShowMore, useParts } from "@/components/ui";
import { KIND_LABEL, KINDS } from "@/lib/labels";
import { messageOf, request } from "@/lib/request";
import type { AccessRequest, OrganizationKind, OrganizationSummary, PlatformData, SignInLink } from "@/lib/types";

const FILTERS: { id: KindFilter; label: string; title: string }[] = [
  { id: "any", label: "All", title: "Accounts" },
  { id: "school", label: "Schools", title: "Schools" },
  { id: "centre", label: "Centres", title: "Tutorial centres" },
  { id: "family", label: "Families", title: "Families" },
];
const SORTS = ["Newest", "Name", "Most students", "Recently active"] as const;
const ANY = "any";

const Usage = ({ account }: { account: OrganizationSummary }) => (
  <span className={`usage ${isNearlyFull(account) ? "usage-full" : ""}`}>
    <span className="num">{account.students} of {account.studentLimit}</span>
    <Track percent={Math.min(100, (account.students / account.studentLimit) * 100)} />
  </span>
);

export default function AccountsView({ data, kind, now, onCreate, onKind, onOpen }: { data: PlatformData; kind: KindFilter; now: number; onCreate: () => void; onKind: (kind: KindFilter) => void; onOpen: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const [state, setState] = useState(ANY);
  const [sort, setSort] = useState<(typeof SORTS)[number]>("Newest");
  const [limit, more] = useParts([kind, state, sort, search].join("|"));
  const needle = search.trim().toLowerCase();
  const shown = data.organizations
    .filter((item) => kind === ANY || item.kind === kind)
    .filter((item) => state === ANY || stateOf(item, now) === state)
    .filter((item) => [item.name, item.code, item.phone ?? "", ...item.owners.flatMap((owner) => [owner.name, owner.email])].join(" ").toLowerCase().includes(needle))
    .sort((first, second) => {
      if (sort === "Name") return first.name.localeCompare(second.name);
      if (sort === "Most students") return second.students - first.students;
      if (sort === "Recently active") return (second.lastActiveAt ?? "").localeCompare(first.lastActiveAt ?? "");
      return second.createdAt.localeCompare(first.createdAt);
    });
  return (
    <>
      <header className="page-head">
        <div><h1>{FILTERS.find((item) => item.id === kind)?.title}</h1><p>Each one has its own private space. Open it to see its people, payments and how to reach the owner.</p></div>
        <button className="btn btn-primary" onClick={onCreate} type="button"><Plus aria-hidden="true" size={20} /> New account</button>
      </header>
      <section className="panel panel-flush">
        {data.organizations.length > 0 && (
          <>
          <div className="segments-bar">
            <div aria-label="Type" className="segments" role="group">
              {FILTERS.map((item) => <button aria-pressed={kind === item.id} key={item.id} onClick={() => onKind(item.id)} type="button">{item.label} <span className="num">{data.organizations.filter((account) => item.id === ANY || account.kind === item.id).length}</span></button>)}
            </div>
          </div>
          <div className="toolbar">
            <input aria-label="Search accounts" className="input" onChange={(event) => setSearch(event.target.value)} placeholder="Search by account or owner" type="search" value={search} />
            <select aria-label="Status" className="input input-fit" onChange={(event) => setState(event.target.value)} value={state}><option value={ANY}>Any status</option>{ACCOUNT_STATES.map((item) => <option key={item}>{item}</option>)}</select>
            <select aria-label="Sort accounts" className="input input-fit" onChange={(event) => setSort(event.target.value as typeof sort)} value={sort}>{SORTS.map((item) => <option key={item}>{item}</option>)}</select>
          </div>
          </>
        )}
        {shown.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Account</th><th>Students</th><th>Teachers</th><th>Exams finished</th><th>Paid until</th><th>Last active</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {shown.slice(0, limit).map((item) => (
                  <tr key={item.id}>
                    <td><Person detail={`${KIND_LABEL[item.kind]} · ${item.owners.map((owner) => owner.name).join(", ")}`} name={item.name} /></td>
                    <td data-label="Students"><Usage account={item} /></td>
                    <td className="num" data-label="Teachers">{item.teachers}</td>
                    <td className="num cell-extra" data-label="Exams finished">{item.finished}</td>
                    <td className="cell-extra" data-label="Paid until">{item.paidUntil ? formatDay(item.paidUntil) : <span className="hint">No end date</span>}</td>
                    <td data-label="Active">{item.lastActiveAt ? formatDay(item.lastActiveAt) : <span className="hint">Not yet</span>}</td>
                    <td className="cell-first"><span className={`tag ${STATE_TAG[stateOf(item, now)]}`}>{stateOf(item, now)}</span></td>
                    <td><button aria-label={`Open ${item.name}`} className="btn btn-small btn-outline" onClick={() => onOpen(item.id)} type="button">Open</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : data.organizations.length
          ? <Empty title="Nothing here">Nothing matches this search and these filters.</Empty>
          : <Empty action={<button className="btn btn-primary" onClick={onCreate} type="button">New account</button>} title="No accounts yet">Create one for your first school, tutorial centre or family.</Empty>}
        <ShowMore limit={limit} onMore={more} total={shown.length} />
      </section>
    </>
  );
}

/** What is already known about whoever the account is for. */
export type Prefill = Partial<Pick<AccessRequest, "id" | "organization" | "kind" | "name" | "email" | "phone" | "students">>;

export function CreateAccount({ from, onChange, onClose, onLink }: { from?: Prefill; onChange: Change; onClose: () => void; onLink: (offer: LinkOffer) => void }) {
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
        <div className="form-pair">
          <div className="field"><label htmlFor="c-email">Owner’s email</label><input className="input" defaultValue={from?.email} id="c-email" maxLength={200} name="ownerEmail" required type="email" /></div>
          <div className="field"><label htmlFor="c-phone">Phone number (optional)</label><input className="input" defaultValue={from?.phone} id="c-phone" maxLength={40} name="phone" type="tel" /></div>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="btn btn-outline" onClick={onClose} type="button">Cancel</button>
          <button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Creating…" : "Create account"}</button>
        </div>
      </form>
    </Dialog>
  );
}
