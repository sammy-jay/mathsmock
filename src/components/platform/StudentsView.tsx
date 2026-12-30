import { Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

import { EVERYONE, PeopleTable, PeopleToolbar, usePeople, type PeopleQuery } from "@/components/platform/people";
import { formatDay, type Change } from "@/components/platform/shared";
import EmailLogins from "@/components/EmailLogins";
import Credentials from "@/components/staff/Credentials";
import { Dialog, Empty, Person } from "@/components/ui";
import { plural } from "@/lib/exam";
import { messageOf, request } from "@/lib/request";
import { readRoster } from "@/lib/roster";
import type { Credential, OrganizationSummary, PlatformStudent } from "@/lib/types";

const BATCH = 100;
const STATUSES = [
  { value: "", label: "All enrolled" },
  { value: "no-pin", label: "Needs a PIN" },
  { value: "never", label: "Never signed in" },
  { value: "away", label: "Not seen for 30 days" },
  { value: "removed", label: "Removed" },
];

type Issued = { credentials: Credential[]; emailed?: number; organization: string };

export default function StudentsView({ accounts, email, onChange, onQuery, onSignedOut, query, version }: {
  accounts: OrganizationSummary[];
  email: boolean;
  onChange: Change;
  onQuery: (query: PeopleQuery) => void;
  onSignedOut: () => void;
  query: PeopleQuery;
  version: number;
}) {
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<PlatformStudent | null>(null);
  const [issued, setIssued] = useState<Issued | null>(null);
  const page = usePeople<PlatformStudent>("students", query, version, onSignedOut);
  return (
    <>
      <header className="page-head">
        <div><h1>Students</h1><p>Every enrolled student, so you can help with sign-in. Scores and answers stay with their teachers.</p></div>
        {accounts.length > 0 && <button className="btn btn-primary" onClick={() => setAdding(true)} type="button"><Plus aria-hidden="true" size={20} /> Add students</button>}
      </header>
      <section className="panel panel-flush">
        <PeopleToolbar accounts={accounts} onQuery={onQuery} query={query} searchLabel="Search by name or student ID" statuses={STATUSES} />
        <PeopleTable<PlatformStudent>
          empty={<Empty action={<button className="btn btn-outline" onClick={() => onQuery(EVERYONE)} type="button">Show everyone</button>} title="No students here">Nobody matches this search and these filters.</Empty>}
          headings={["Student", "Account", "Classes", "Exams finished", "Last signed in"]}
          onPage={(next) => onQuery({ ...query, page: next })}
          page={page}
          query={query}
        >
          {(student) => (
            <tr key={student.id}>
              <td><Person detail={<span className="num">{student.loginId}</span>} name={student.name} /></td>
              <td data-label="Account">{student.organization}</td>
              <td className="cell-extra" data-label="Classes">{student.classes.length ? student.classes.join(", ") : <span className="hint">None</span>}</td>
              <td className="num cell-extra" data-label="Exams finished">{student.finished}</td>
              <td data-label="Last signed in">{student.status === "removed"
                ? <span className="tag tag-weak">Removed</span>
                : student.lastSeenAt ? formatDay(student.lastSeenAt) : student.hasPin ? <span className="hint">Never</span> : <span className="tag tag-building">Needs a PIN</span>}</td>
              <td><button aria-label={`Manage ${student.name}`} className="btn btn-small btn-outline" onClick={() => setOpen(student)} type="button">Manage</button></td>
            </tr>
          )}
        </PeopleTable>
      </section>
      <AnimatePresence>{adding && <AddStudents accounts={accounts} email={email} onChange={onChange} onClose={() => setAdding(false)} onIssued={(next) => { setAdding(false); setIssued(next); }} orgId={query.org} />}</AnimatePresence>
      <AnimatePresence>{open && <ManageStudent key={open.id} onChange={onChange} onClose={() => setOpen(null)} onIssued={(next) => { setOpen(null); setIssued(next); }} student={open} />}</AnimatePresence>
      <AnimatePresence>{issued && <Credentials credentials={issued.credentials} emailed={issued.emailed} onClose={() => setIssued(null)} organization={issued.organization} />}</AnimatePresence>
    </>
  );
}

function AddStudents({ accounts, email, onChange, onClose, onIssued, orgId }: { accounts: OrganizationSummary[]; email: boolean; onChange: Change; onClose: () => void; onIssued: (issued: Issued) => void; orgId: string }) {
  const [account, setAccount] = useState(accounts.find((item) => item.id === orgId) ?? accounts[0]);
  const [classId, setClassId] = useState(account.classes[0]?.id ?? "");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [emailLogins, setEmailLogins] = useState(true);
  const { people: names, unclear } = readRoster(text);
  const parents = names.filter((person) => person.guardianEmail).length;
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { credentials, emailed } = await onChange(() => request<{ credentials: Credential[]; emailed: number }>("/api/platform/students", "POST", { orgId: account.id, classId, names, emailLogins: email && parents > 0 && emailLogins }));
      onIssued({ credentials, emailed, organization: account.name });
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };
  return (
    <Dialog description="Each student gets an ID and a PIN, ready to print as login slips." onClose={onClose} title="Add students">
      <form className="form" onSubmit={submit}>
        <div className="form-pair">
          <div className="field">
            <label htmlFor="ps-org">Account</label>
            <select className="input" id="ps-org" onChange={(event) => {
              const next = accounts.find((item) => item.id === event.target.value) ?? account;
              setAccount(next);
              setClassId(next.classes[0]?.id ?? "");
            }} value={account.id}>{accounts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            <small>{account.students} of {plural(account.studentLimit, "place")} used</small>
          </div>
          <div className="field">
            <label htmlFor="ps-class">Class</label>
            <select className="input" id="ps-class" onChange={(event) => setClassId(event.target.value)} value={classId}>
              {account.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              <option value="">No class for now</option>
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="ps-names">Full names, one on each line</label>
          <textarea className="input" id="ps-names" onChange={(event) => setText(event.target.value)} placeholder={"Amina Bello\nChidi Okafor"} required rows={8} value={text} />
          <small>Paste a column from a spreadsheet, up to {BATCH} names at a time. A parent’s email can go after a name.</small>
        </div>
        {unclear.length > 0 && <p className="hint-warning" role="status">Check {unclear.length === 1 ? "this line" : "these lines"}: {unclear.slice(0, 3).join(" / ")}</p>}
        <EmailLogins checked={emailLogins} count={parents} enabled={email} onChange={setEmailLogins} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="btn btn-outline" onClick={onClose} type="button">Cancel</button>
          <button className="btn btn-primary" disabled={saving || !names.length || names.length > BATCH || unclear.length > 0} type="submit">{saving ? "Adding…" : names.length > BATCH ? `${names.length} is over the limit of ${BATCH}` : `Add ${plural(names.length, "student")}`}</button>
        </div>
      </form>
    </Dialog>
  );
}

function ManageStudent({ onChange, onClose, onIssued, student }: { onChange: Change; onClose: () => void; onIssued: (issued: Issued) => void; student: PlatformStudent }) {
  const [confirming, setConfirming] = useState<"pin" | "remove" | "erase" | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const url = `/api/platform/students/${student.id}`;
  const run = async (action: () => Promise<void>) => {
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
  const setStatus = (status: PlatformStudent["status"], done: string) => run(async () => {
    await onChange(() => request(url, "PATCH", { status }), done);
    onClose();
  });
  return (
    <Dialog description={`Student ID ${student.loginId}`} onClose={onClose} title={student.name} wide>
      <div className="form">
        <div className="student-summary">
          <dl>
            <div><dt>Account</dt><dd>{student.organization}</dd></div>
            <div><dt>Last signed in</dt><dd>{student.lastSeenAt ? formatDay(student.lastSeenAt) : "Never"}</dd></div>
            <div><dt>Classes</dt><dd>{student.classes.join(", ") || "None"}</dd></div>
            <div><dt>Exams finished</dt><dd className="num">{student.finished}</dd></div>
          </dl>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {student.status === "active" ? (
          <>
            <section className="form-section">
              <h3>New PIN</h3>
              <p>{student.hasPin ? "For a lost PIN. The old one stops working and they’re signed out, even in the middle of an exam." : "They need one before they can sign in."}</p>
              <button className="btn btn-outline" disabled={busy} onClick={() => student.hasPin && confirming !== "pin" ? setConfirming("pin") : void run(async () => {
                const { credentials } = await onChange(() => request<{ credentials: Credential[] }>(`${url}/pin`, "POST"));
                onIssued({ credentials, organization: student.organization });
              })} type="button">{confirming === "pin" ? "Yes, replace the PIN" : "Make a new PIN"}</button>
            </section>
            <form className="form-section" onSubmit={(event) => {
              event.preventDefault();
              const guardianEmail = String(new FormData(event.currentTarget).get("guardianEmail")).trim();
              void run(async () => { await onChange(() => request(url, "PATCH", { guardianEmail }), guardianEmail ? `${student.name}’s parent is ${guardianEmail}.` : `${student.name} has no parent’s email now.`); onClose(); });
            }}>
              <h3>Parent’s email</h3>
              <p>Sign-in details can be sent here. It also puts them on the Parents page.</p>
              <div className="inline-form"><div className="field"><label className="sr-only" htmlFor="ps-parent">Parent’s email</label><input className="input" defaultValue={student.guardianEmail} id="ps-parent" maxLength={200} name="guardianEmail" placeholder="None yet" type="email" /></div><button className="btn btn-outline" disabled={busy} type="submit">Save</button></div>
            </form>
            <section className="form-section">
              <h3>Remove from {student.organization}</h3>
              <p>{student.name} is signed out, can’t sign in, and frees a place. Their results stay with the account, and you can let them back in later.</p>
              <button className="btn btn-danger" disabled={busy} onClick={() => confirming === "remove" ? void setStatus("removed", `${student.name} no longer has access.`) : setConfirming("remove")} type="button">{confirming === "remove" ? `Yes, remove ${student.name}` : "Remove"}</button>
            </section>
          </>
        ) : (
          <>
          <section className="form-section">
            <h3>Let {student.name} back in</h3>
            <p>Takes up a place again. Their old student ID and PIN work as before.</p>
            <button className="btn btn-outline" disabled={busy} onClick={() => void setStatus("active", `${student.name} can sign in again.`)} type="button">Restore</button>
          </section>
          <section className="form-section">
            <h3>Delete everything about {student.name}</h3>
            <p>For when a family asks for their child’s records to be deleted. Their name, results, answers and messages all go. This can’t be undone.</p>
            <button className="btn btn-danger" disabled={busy} onClick={() => confirming === "erase" ? void run(async () => { await onChange(() => request(url, "DELETE"), `Everything about ${student.name} has been deleted.`); onClose(); }) : setConfirming("erase")} type="button">{confirming === "erase" ? "Yes, delete for good" : "Delete for good"}</button>
          </section>
          </>
        )}
      </div>
    </Dialog>
  );
}
