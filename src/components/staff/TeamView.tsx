import { Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

import type { Save } from "@/components/staff/shared";
import ShareLink, { joinUrl, linkNote } from "@/components/ShareLink";
import { Dialog, Person } from "@/components/ui";
import { formatDate } from "@/lib/exam";
import { teamLabel } from "@/lib/labels";
import { messageOf, request } from "@/lib/request";
import type { DashboardData, SignInLink, StaffRole, StaffSummary } from "@/lib/types";

type Open = { name: "invite" } | { name: "edit"; id: string } | { name: "link"; person: StaffSummary; link: SignInLink; fresh: boolean } | null;

export default function TeamView({ data, onSave }: { data: DashboardData; onSave: Save }) {
  const [open, setOpen] = useState<Open>(null);
  const label = teamLabel(data.organization.kind);
  const toMark = (id: string) => data.attempts.filter((attempt) => attempt.teacherId === id && attempt.markingStatus === "pending").length;
  const editing = open?.name === "edit" ? data.staff.find((person) => person.id === open.id) : undefined;
  return (
    <>
      <header className="page-head">
        <div><h1>{label.many}</h1><p>Each {label.one} sets their own exams and sees only the classes they teach. Owners see and manage everything.</p></div>
        <button className="btn btn-primary" onClick={() => setOpen({ name: "invite" })} type="button"><Plus aria-hidden="true" size={20} /> Add a {label.one}</button>
      </header>
      <section className="panel panel-flush">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th>Access</th><th>Classes</th><th>Students</th><th>Exams set</th><th>To mark</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {data.staff.map((person) => {
                const classes = data.classes.filter((item) => item.teacherIds.includes(person.id));
                return (
                  <tr key={person.id}>
                    <td><Person detail={person.email} name={person.id === data.me.id ? `${person.name} (you)` : person.name} /></td>
                    <td data-label="Access">{person.role === "owner" ? "Owner" : "Teacher"}</td>
                    <td data-label="Classes">{classes.length ? classes.map((item) => item.name).join(", ") : <span className="hint">None yet</span>}</td>
                    <td data-label="Students" className="num">{data.students.filter((student) => student.status === "active" && classes.some((item) => student.classIds.includes(item.id))).length}</td>
                    <td data-label="Exams set" className="num">{data.exams.filter((exam) => exam.createdBy === person.id && exam.status === "published").length}</td>
                    <td data-label="To mark">{toMark(person.id) ? <span className="tag tag-building num">{toMark(person.id)}</span> : <span className="hint">None</span>}</td>
                    <td data-label="Status">{person.status === "invited"
                      ? <span className="tag tag-building">Hasn’t signed in yet</span>
                      : <span className="hint">{person.lastSeenAt ? `Signed in ${formatDate(person.lastSeenAt)}` : "Active"}</span>}</td>
                    <td><button aria-label={`Manage ${person.name}`} className="btn btn-small btn-outline" onClick={() => setOpen({ name: "edit", id: person.id })} type="button">Manage</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <AnimatePresence>{open?.name === "invite" && <InviteForm email={data.email} label={label.one} onClose={() => setOpen(null)} onLink={(person, link) => setOpen({ name: "link", person, link, fresh: true })} onSave={onSave} />}</AnimatePresence>
      <AnimatePresence>
        {open?.name === "link" && (
          <Dialog description={linkNote(open.person.email, open.link.emailed)} onClose={() => setOpen(null)} title={`Sign-in link for ${open.person.name}`}>
            <ShareLink label="Sign-in link" message={open.fresh ? `You’ve been added to ${data.organization.name} on MathsMock. Set your password here:` : "Set a new MathsMock password here:"} url={joinUrl(open.link.token)} />
            {open.fresh && <p className="hint" style={{ marginTop: 18 }}>Next, open Classes and choose which classes {open.person.name} teaches.</p>}
          </Dialog>
        )}
      </AnimatePresence>
      <AnimatePresence>{editing && <EditPerson key={editing.id} me={editing.id === data.me.id} onClose={() => setOpen(null)} onLink={(link) => setOpen({ name: "link", person: editing, link, fresh: false })} onSave={onSave} person={editing} />}</AnimatePresence>
    </>
  );
}

function RoleField({ disabled, value }: { disabled?: boolean; value: StaffRole }) {
  return (
    <div className="field">
      <label htmlFor="t-role">Access</label>
      <select className="input" defaultValue={value} disabled={disabled} id="t-role" name="role">
        <option value="teacher">Teacher: their own classes and exams</option>
        <option value="owner">Owner: everything, including teachers and settings</option>
      </select>
    </div>
  );
}

function InviteForm({ email, label, onClose, onLink, onSave }: { email: boolean; label: string; onClose: () => void; onLink: (person: StaffSummary, link: SignInLink) => void; onSave: Save }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError("");
    try {
      const { teacher, ...link } = await onSave(() => request<{ teacher: StaffSummary } & SignInLink>("/api/staff/teachers", "POST", values));
      onLink(teacher, link);
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };
  return (
    <Dialog description={email ? "We’ll email them a link. They set their own password." : "You’ll get a link to send them. They set their own password."} onClose={onClose} title={`Add a ${label}`}>
      <form className="form" onSubmit={submit}>
        <div className="field"><label htmlFor="t-name">Full name</label><input autoFocus className="input" id="t-name" maxLength={80} name="name" required /><small>Students see this name.</small></div>
        <div className="field"><label htmlFor="t-email">Email they’ll sign in with</label><input className="input" id="t-email" maxLength={200} name="email" required type="email" /></div>
        <RoleField value="teacher" />
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions"><button className="btn btn-outline" onClick={onClose} type="button">Cancel</button><button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Adding…" : "Add and get link"}</button></div>
      </form>
    </Dialog>
  );
}

function EditPerson({ me, onClose, onLink, onSave, person }: { me: boolean; onClose: () => void; onLink: (link: SignInLink) => void; onSave: Save; person: StaffSummary }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (reason) {
      setError(messageOf(reason));
      setBusy(false);
    }
  };
  const url = `/api/staff/teachers/${person.id}`;
  return (
    <Dialog description={person.email} onClose={onClose} title={person.name}>
      <form className="form" onSubmit={(event) => {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget));
        void run(async () => { await onSave(() => request(url, "PATCH", { role: person.role, ...values }), "Changes saved."); onClose(); });
      }}>
        <div className="field"><label htmlFor="t-name">Full name</label><input className="input" defaultValue={person.name} id="t-name" maxLength={80} name="name" required /></div>
        <RoleField disabled={me} value={person.role} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <div><button className="btn btn-primary" disabled={busy} type="submit">Save changes</button></div>
        {!me && (
          <>
            <section className="form-section">
              <h3>Sign-in link</h3>
              <p>{person.status === "invited" ? "Makes a fresh link if the first one was lost or has expired." : "For a forgotten password. Their old password works until they use the link."}</p>
              <button className="btn btn-outline" disabled={busy} onClick={() => void run(async () => onLink(await request<SignInLink>(`${url}/link`, "POST")))} type="button">Get a new link</button>
            </section>
            <section className="form-section">
              <h3>Remove from the team</h3>
              <p>{person.name} is signed out and can’t get back in. Their exams, questions and results stay with you.</p>
              <button className="btn btn-danger" disabled={busy} onClick={() => removing ? void run(async () => { await onSave(() => request(url, "DELETE"), `${person.name} no longer has access.`); onClose(); }) : setRemoving(true)} type="button">{removing ? `Yes, remove ${person.name}` : "Remove"}</button>
            </section>
          </>
        )}
      </form>
    </Dialog>
  );
}
