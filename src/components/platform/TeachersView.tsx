import { Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

import { EVERYONE, PeopleTable, PeopleToolbar, usePeople, type PeopleQuery } from "@/components/platform/people";
import { formatDay, type Change, type LinkOffer } from "@/components/platform/shared";
import { Dialog, Empty, Person } from "@/components/ui";
import { messageOf, request } from "@/lib/request";
import type { OrganizationSummary, PlatformTeacher, SignInLink, StaffSummary } from "@/lib/types";

const STATUSES = [
  { value: "", label: "Everyone with access" },
  { value: "invited", label: "Hasn’t signed in yet" },
  { value: "away", label: "Not seen for 30 days" },
  { value: "removed", label: "Removed" },
];

export default function TeachersView({ accounts, onChange, onLink, onQuery, onSignedOut, query, version }: {
  accounts: OrganizationSummary[];
  onChange: Change;
  onLink: (offer: LinkOffer) => void;
  onQuery: (query: PeopleQuery) => void;
  onSignedOut: () => void;
  query: PeopleQuery;
  version: number;
}) {
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<PlatformTeacher | null>(null);
  const page = usePeople<PlatformTeacher>("teachers", query, version, onSignedOut);
  return (
    <>
      <header className="page-head">
        <div><h1>Teachers</h1><p>Everyone who sets and marks exams, at every school and tutorial centre, and tutors who work with families.</p></div>
        {accounts.length > 0 && <button className="btn btn-primary" onClick={() => setAdding(true)} type="button"><Plus aria-hidden="true" size={20} /> Add a teacher</button>}
      </header>
      <section className="panel panel-flush">
        <PeopleToolbar accounts={accounts} onQuery={onQuery} query={query} searchLabel="Search by name or email" statuses={STATUSES} />
        <PeopleTable<PlatformTeacher>
          empty={<Empty action={<button className="btn btn-outline" onClick={() => onQuery(EVERYONE)} type="button">Show everyone</button>} title="No teachers here">Nobody matches this search and these filters.</Empty>}
          headings={["Teacher", "Account", "Access", "Classes", "Exams set", "Last signed in"]}
          onPage={(next) => onQuery({ ...query, page: next })}
          page={page}
          query={query}
        >
          {(person) => (
            <tr key={person.id}>
              <td><Person detail={person.email} name={person.name} /></td>
              <td data-label="Account">{person.organization}</td>
              <td data-label="Access">{person.role === "owner" ? "Owner" : "Teacher"}</td>
              <td className="cell-extra" data-label="Classes">{person.classes.length ? person.classes.join(", ") : <span className="hint">None</span>}</td>
              <td className="num cell-extra" data-label="Exams set">{person.exams}</td>
              <td data-label="Last signed in">{person.status === "removed"
                ? <span className="tag tag-weak">Removed</span>
                : person.status === "invited" ? <span className="tag tag-building">Not yet</span> : person.lastSeenAt ? formatDay(person.lastSeenAt) : "Active"}</td>
              <td><button aria-label={`Manage ${person.name}`} className="btn btn-small btn-outline" onClick={() => setOpen(person)} type="button">Manage</button></td>
            </tr>
          )}
        </PeopleTable>
      </section>
      <AnimatePresence>{adding && <AddTeacher accounts={accounts} onChange={onChange} onClose={() => setAdding(false)} onLink={(offer) => { setAdding(false); onLink(offer); }} orgId={query.org} />}</AnimatePresence>
      <AnimatePresence>{open && <ManageTeacher key={open.id} onChange={onChange} onClose={() => setOpen(null)} onLink={(offer) => { setOpen(null); onLink(offer); }} person={open} />}</AnimatePresence>
    </>
  );
}

function RoleOptions() {
  return (
    <>
      <option value="teacher">Teacher: their own classes and exams</option>
      <option value="owner">Owner: everything in the account</option>
    </>
  );
}

function AddTeacher({ accounts, onChange, onClose, onLink, orgId }: { accounts: OrganizationSummary[]; onChange: Change; onClose: () => void; onLink: (offer: LinkOffer) => void; orgId: string }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError("");
    try {
      const { teacher, ...link } = await onChange(() => request<{ teacher: StaffSummary } & SignInLink>("/api/platform/teachers", "POST", values));
      onLink({ ...link, person: teacher.name, email: teacher.email, organization: accounts.find((item) => item.id === values.orgId)?.name ?? "", fresh: true });
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };
  return (
    <Dialog description="You’ll get a link to send them. They set their own password." onClose={onClose} title="Add a teacher">
      <form className="form" onSubmit={submit}>
        <div className="field"><label htmlFor="pt-org">Account</label><select className="input" defaultValue={orgId || accounts[0]?.id} id="pt-org" name="orgId">{accounts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
        <div className="field"><label htmlFor="pt-name">Full name</label><input className="input" id="pt-name" maxLength={80} name="name" required /></div>
        <div className="field"><label htmlFor="pt-email">Email they’ll sign in with</label><input className="input" id="pt-email" maxLength={200} name="email" required type="email" /></div>
        <div className="field"><label htmlFor="pt-role">Access</label><select className="input" id="pt-role" name="role"><RoleOptions /></select></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions"><button className="btn btn-outline" onClick={onClose} type="button">Cancel</button><button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Adding…" : "Add and get link"}</button></div>
      </form>
    </Dialog>
  );
}

export function ManageTeacher({ onChange, onClose, onLink, person }: { onChange: Change; onClose: () => void; onLink: (offer: LinkOffer) => void; person: PlatformTeacher }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  const url = `/api/platform/teachers/${person.id}`;
  const removed = person.status === "removed";
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (reason) {
      setError(messageOf(reason));
      setBusy(false);
      setRemoving(false);
    }
  };
  const getLink = () => run(async () => {
    const link = await onChange(() => request<SignInLink>(`${url}/link`, "POST"));
    onLink({ ...link, person: person.name, email: person.email, organization: person.organization, fresh: false });
  });
  return (
    <Dialog description={person.email} onClose={onClose} title={person.name} wide>
      <div className="form">
        <div className="student-summary">
          <dl>
            <div><dt>Account</dt><dd>{person.organization}</dd></div>
            <div><dt>Last signed in</dt><dd>{person.lastSeenAt ? formatDay(person.lastSeenAt) : "Never"}</dd></div>
            <div><dt>Classes</dt><dd>{person.classes.join(", ") || "None"}</dd></div>
            <div><dt>Exams set</dt><dd className="num">{person.exams}</dd></div>
          </dl>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {!removed && (
          <form className="form" onSubmit={(event) => {
            event.preventDefault();
            const values = Object.fromEntries(new FormData(event.currentTarget));
            void run(async () => { await onChange(() => request(url, "PATCH", values), `${String(values.name)} is up to date.`); onClose(); });
          }}>
            <div className="form-pair">
              <div className="field"><label htmlFor="pt-name">Full name</label><input className="input" defaultValue={person.name} id="pt-name" maxLength={80} name="name" required /></div>
              <div className="field"><label htmlFor="pt-role">Access</label><select className="input" defaultValue={person.role} id="pt-role" name="role"><RoleOptions /></select></div>
            </div>
            <div><button className="btn btn-primary" disabled={busy} type="submit">Save changes</button></div>
          </form>
        )}
        <section className="form-section">
          <h3>{removed ? "Give access back" : "Sign-in link"}</h3>
          <p>{removed
            ? "Makes a link they can use to set a new password. Their classes need to be chosen again."
            : person.status === "invited" ? "Makes a fresh link if the first one was lost or has expired." : "For a forgotten password. Their old password works until they use the link."}</p>
          <button className="btn btn-outline" disabled={busy} onClick={() => void getLink()} type="button">{removed ? "Restore and get link" : "Get a new link"}</button>
        </section>
        {!removed && (
          <section className="form-section">
            <h3>Remove from {person.organization}</h3>
            <p>{person.name} is signed out and can’t get back in. Their exams, questions and results stay with the account.</p>
            <button className="btn btn-danger" disabled={busy} onClick={() => removing ? void run(async () => { await onChange(() => request(url, "DELETE"), `${person.name} no longer has access.`); onClose(); }) : setRemoving(true)} type="button">{removing ? `Yes, remove ${person.name}` : "Remove"}</button>
          </section>
        )}
      </div>
    </Dialog>
  );
}
