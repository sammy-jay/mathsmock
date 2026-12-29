import { KeyRound, Plus } from "lucide-react";
import { useState } from "react";

import Credentials from "@/components/staff/Credentials";
import { classNames, titleOf, type Save } from "@/components/staff/shared";
import { Avatar, Dialog, Empty, Person, Ring, ScoreTag, TopicBars } from "@/components/ui";
import { averageOf, formatDate, percentOf, plural, topicScores } from "@/lib/exam";
import { messageOf, request } from "@/lib/request";
import type { AttemptSummary, Credential, DashboardData, StudentSummary } from "@/lib/types";

const ANY = "any";
const REMOVED = "removed";
const WEAKEST_SHOWN = 6;
const BATCH = 100;
const SORTS = ["Name", "Recently active", "Lowest average", "Most exams"] as const;

export default function StudentsView({ classFilter, data, onClassFilter, onMessage, onOpen, onOpenStudent, onSave, openId }: {
  classFilter: string;
  data: DashboardData;
  onClassFilter: (classId: string) => void;
  onMessage: (studentId: string) => void;
  onOpen: (attemptId: string) => void;
  onOpenStudent: (studentId: string | null) => void;
  onSave: Save;
  /** The student whose details are open. Kept by the dashboard, so search can open one. */
  openId: string | null;
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<(typeof SORTS)[number]>("Name");
  const [adding, setAdding] = useState(false);
  const [renewing, setRenewing] = useState(false);
  const [credentials, setCredentials] = useState<Credential[] | null>(null);
  const isOwner = data.me.role === "owner";
  const { activeStudents, studentLimit } = data.organization;

  const students = data.students.map((student) => {
    const attempts = data.attempts.filter((attempt) => attempt.studentId === student.id);
    return { ...student, attempts, average: averageOf(attempts) };
  });
  const removed = students.filter((student) => student.status === "removed").length;
  const needle = search.trim().toLowerCase();
  const shown = students
    .filter((student) => (classFilter === REMOVED) === (student.status === "removed"))
    .filter((student) => classFilter === ANY || classFilter === REMOVED || (classFilter === "none" ? !student.classIds.length : student.classIds.includes(classFilter)))
    .filter((student) => `${student.name} ${student.loginId}`.toLowerCase().includes(needle))
    .sort((first, second) => {
      if (sort === "Lowest average") return (first.average ?? 101) - (second.average ?? 101);
      if (sort === "Most exams") return second.attempts.length - first.attempts.length;
      if (sort === "Recently active") return (second.lastSeenAt ?? "").localeCompare(first.lastSeenAt ?? "");
      return first.name.localeCompare(second.name);
    });
  const open = students.find((student) => student.id === openId);
  const canAdd = isOwner || data.classes.length > 0;

  const issue = async (ids: string[]) => {
    const result = await onSave(() => request<{ credentials: Credential[] }>("/api/staff/students/pins", "POST", { studentIds: ids }));
    setCredentials(result.credentials);
  };

  return (
    <>
      <header className="page-head">
        <div><h1>Students</h1><p>Only students enrolled here can sign in and sit exams. {isOwner && `${activeStudents} of ${plural(studentLimit, "place")} used.`}</p></div>
        {canAdd && <button className="btn btn-primary" onClick={() => setAdding(true)} type="button"><Plus aria-hidden="true" size={20} /> Add students</button>}
      </header>
      <section className="panel panel-flush">
        <div className="toolbar">
          <input aria-label="Search students" className="input" onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or ID" type="search" value={search} />
          <select aria-label="Class" className="input input-fit" onChange={(event) => onClassFilter(event.target.value)} value={classFilter}>
            <option value={ANY}>All classes</option>
            {data.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            {isOwner && <option value="none">Not in a class</option>}
            {removed > 0 && <option value={REMOVED}>Removed ({removed})</option>}
          </select>
          <select aria-label="Sort students" className="input input-fit" onChange={(event) => setSort(event.target.value as typeof sort)} value={sort}>{SORTS.map((item) => <option key={item}>{item}</option>)}</select>
          {classFilter !== REMOVED && shown.length > 1 && <button className="btn btn-outline" onClick={() => setRenewing(true)} type="button"><KeyRound aria-hidden="true" size={18} /> New PINs</button>}
        </div>
        {shown.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Student</th><th>Classes</th><th>Exams</th><th>Average</th><th>Last signed in</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {shown.map((student) => (
                  <tr key={student.id}>
                    <td><Person detail={<span className="num">{student.loginId}</span>} name={student.name} /></td>
                    <td data-label="Classes">{classNames(data, student.classIds) || <span className="hint">None</span>}</td>
                    <td data-label="Exams" className="num">{student.attempts.length}</td>
                    <td data-label="Average">{student.average === null ? <span className="hint">No score yet</span> : <ScoreTag percent={student.average} />}</td>
                    <td data-label="Last signed in">{student.lastSeenAt ? formatDate(student.lastSeenAt) : student.hasPin ? <span className="hint">Never</span> : <span className="tag tag-building">Needs a PIN</span>}</td>
                    <td><button aria-label={`Open ${student.name}`} className="btn btn-small btn-outline" onClick={() => onOpenStudent(student.id)} type="button">Open</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : students.length
          ? <Empty title="No students here">Nobody matches this class and search.</Empty>
          : <Empty action={canAdd ? <button className="btn btn-primary" onClick={() => setAdding(true)} type="button">Add students</button> : undefined} title="No students yet">{canAdd ? "Paste a list of names. Each student gets an ID and a PIN to sign in with." : "Students appear here once you’re added to a class."}</Empty>}
      </section>
      {adding && (
        <AddStudents
          classFilter={classFilter}
          data={data}
          onClose={() => setAdding(false)}
          onCredentials={(issued) => { setAdding(false); setCredentials(issued); }}
          onSave={onSave}
        />
      )}
      {renewing && (
        <Dialog description="Use this when login slips are lost. Old PINs stop working at once, and anyone signed in is signed out." onClose={() => setRenewing(false)} title={`New PINs for ${plural(Math.min(shown.length, BATCH), "student")}?`}>
          {shown.length > BATCH && <p>This covers the first {BATCH} of {shown.length} shown. Pick a class to work through the rest.</p>}
          <RenewActions onClose={() => setRenewing(false)} onIssue={() => issue(shown.slice(0, BATCH).map((student) => student.id))} />
        </Dialog>
      )}
      {open && !credentials && (
        <StudentDetail
          attempts={open.attempts}
          average={open.average}
          data={data}
          key={open.id}
          onClose={() => onOpenStudent(null)}
          onIssue={() => issue([open.id])}
          onMessage={onMessage}
          onOpen={(id) => { onOpenStudent(null); onOpen(id); }}
          onSave={onSave}
          student={open}
        />
      )}
      {credentials && <Credentials credentials={credentials} onClose={() => setCredentials(null)} organization={data.organization.name} />}
    </>
  );
}

function RenewActions({ onClose, onIssue }: { onClose: () => void; onIssue: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button className="btn btn-outline" onClick={onClose} type="button">Cancel</button>
        <button className="btn btn-primary" disabled={busy} onClick={async () => {
          setBusy(true);
          try { await onIssue(); onClose(); } catch (reason) { setError(messageOf(reason)); setBusy(false); }
        }} type="button">{busy ? "Making PINs…" : "Make new PINs"}</button>
      </div>
    </>
  );
}

function AddStudents({ classFilter, data, onClose, onCredentials, onSave }: { classFilter: string; data: DashboardData; onClose: () => void; onCredentials: (credentials: Credential[]) => void; onSave: Save }) {
  const preset = data.classes.find((item) => item.id === classFilter) ?? data.classes[0];
  const [text, setText] = useState("");
  const [classId, setClassId] = useState(preset?.id ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const names = text.split(/\r?\n/).map((name) => name.trim().replace(/\s+/g, " ")).filter(Boolean);
  const existing = new Set(data.students.filter((student) => student.status === "active").map((student) => student.name.toLowerCase()));
  const repeated = names.filter((name, index) => existing.has(name.toLowerCase()) || names.findIndex((other) => other.toLowerCase() === name.toLowerCase()) !== index);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const result = await onSave(() => request<{ credentials: Credential[] }>("/api/staff/students", "POST", { names, classIds: classId ? [classId] : [] }));
      onCredentials(result.credentials);
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };
  return (
    <Dialog description="Each student gets an ID and a PIN, ready to print as login slips." onClose={onClose} title="Add students">
      <form className="form" onSubmit={submit}>
        <div className="field">
          <label htmlFor="s-class">Class</label>
          <select className="input" id="s-class" onChange={(event) => setClassId(event.target.value)} value={classId}>
            {data.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            {data.me.role === "owner" && <option value="">No class for now</option>}
          </select>
        </div>
        <div className="field">
          <label htmlFor="s-names">Full names, one on each line</label>
          <textarea autoFocus className="input" id="s-names" onChange={(event) => setText(event.target.value)} placeholder={"Amina Bello\nChidi Okafor"} required rows={8} value={text} />
          <small>You can paste a column straight from a spreadsheet, up to {BATCH} names at a time.</small>
        </div>
        {repeated.length > 0 && <p className="hint-warning" role="status">Check for repeats: {[...new Set(repeated)].slice(0, 5).join(", ")}{new Set(repeated).size > 5 && " and more"}. Adding them again creates a second login.</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="btn btn-outline" onClick={onClose} type="button">Cancel</button>
          <button className="btn btn-primary" disabled={saving || !names.length || names.length > BATCH} type="submit">{saving ? "Adding…" : names.length > BATCH ? `${names.length} is over the limit of ${BATCH}` : `Add ${plural(names.length, "student")}`}</button>
        </div>
      </form>
    </Dialog>
  );
}

function StudentDetail({ attempts, average, data, onClose, onIssue, onMessage, onOpen, onSave, student }: {
  attempts: AttemptSummary[];
  average: number | null;
  data: DashboardData;
  onClose: () => void;
  onIssue: () => Promise<void>;
  onMessage: (studentId: string) => void;
  onOpen: (attemptId: string) => void;
  onSave: Save;
  student: StudentSummary;
}) {
  const [name, setName] = useState(student.name);
  const [classIds, setClassIds] = useState(student.classIds);
  const [confirming, setConfirming] = useState<"pin" | "remove" | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isOwner = data.me.role === "owner";
  const active = student.status === "active";
  const changed = name.trim() !== student.name || [...classIds].sort().join() !== [...student.classIds].sort().join();
  const topics = topicScores(attempts).filter((score) => score.percent !== null).sort((a, b) => (a.percent ?? 0) - (b.percent ?? 0)).slice(0, WEAKEST_SHOWN);
  const run = async (action: () => Promise<unknown>, after?: () => void) => {
    setBusy(true);
    setError("");
    try {
      await action();
      after?.();
    } catch (reason) {
      setError(messageOf(reason));
    }
    setBusy(false);
    setConfirming(null);
  };
  const patch = (body: object, done: string) => onSave(() => request(`/api/staff/students/${student.id}`, "PATCH", body), done);
  return (
    <Dialog
      description={`Student ID ${student.loginId}`}
      onClose={onClose}
      title={student.name}
      wide
    >
      <div className="student-summary">
        {average === null ? <Avatar name={student.name} /> : <Ring percent={average} size={104} />}
        <dl>
          <div><dt>Average</dt><dd>{average === null ? "No score yet" : `${average}%`}</dd></div>
          <div><dt>Exams finished</dt><dd className="num">{attempts.length}</dd></div>
          <div><dt>Classes</dt><dd>{classNames(data, student.classIds) || "None"}</dd></div>
          <div><dt>Last signed in</dt><dd>{student.lastSeenAt ? formatDate(student.lastSeenAt) : "Never"}</dd></div>
        </dl>
      </div>
      {active ? (
        <div className="button-row">
          <button className="btn btn-outline" onClick={() => onMessage(student.id)} type="button">Message</button>
          <button className="btn btn-outline" disabled={busy} onClick={() => confirming === "pin" || !student.hasPin ? void run(onIssue) : setConfirming("pin")} type="button">{confirming === "pin" ? "Yes, replace the PIN" : student.hasPin ? "New PIN" : "Give a PIN"}</button>
          {isOwner && <button className="btn btn-danger" disabled={busy} onClick={() => confirming === "remove" ? void run(() => patch({ status: "removed" }, `${student.name} can no longer sign in.`), onClose) : setConfirming("remove")} type="button">{confirming === "remove" ? "Yes, remove" : "Remove"}</button>}
        </div>
      ) : isOwner && <div className="button-row"><button className="btn btn-primary" disabled={busy} onClick={() => void run(() => patch({ status: "active" }, `${student.name} can sign in again.`), onClose)} type="button">Restore student</button></div>}
      {confirming === "pin" && <p className="hint">The old PIN stops working and {student.name} is signed out, even during an exam.</p>}
      {confirming === "remove" && <p className="hint">{student.name} can’t sign in any more, and their place is free for someone else. Results are kept, and you can restore them later.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {topics.length > 0 && <section className="dialog-section"><h3>Weakest topics</h3><TopicBars scores={topics} /></section>}
      <section className="dialog-section">
        <h3>Exams</h3>
        {attempts.length ? (
          <ul className="rows rows-inset">
            {attempts.map((attempt) => (
              <li key={attempt.id}><button className="row" onClick={() => onOpen(attempt.id)} type="button">
                <span className="row-main"><strong>{titleOf(attempt)}</strong><small>{attempt.subject} · {formatDate(attempt.createdAt)}{attempt.warnings > 0 && ` · ${plural(attempt.warnings, "warning")}`}</small></span>
                <ScoreTag percent={percentOf(attempt)} />
              </button></li>
            ))}
          </ul>
        ) : <p className="hint">No finished exams yet.</p>}
      </section>
      {active && (
        <form className="dialog-section form" onSubmit={(event) => { event.preventDefault(); void run(() => patch({ name: name.trim(), classIds }, "Student saved."), onClose); }}>
          <h3>Details</h3>
          <div className="field"><label htmlFor="d-name">Full name</label><input className="input" id="d-name" maxLength={80} onChange={(event) => setName(event.target.value)} required value={name} /></div>
          {data.classes.length > 0 && (
            <fieldset>
              <legend>Classes</legend>
              <div className="checks">{data.classes.map((item) => (
                <label className="check" key={item.id}><input checked={classIds.includes(item.id)} onChange={(event) => setClassIds(event.target.checked ? [...classIds, item.id] : classIds.filter((id) => id !== item.id))} type="checkbox" /><span>{item.name}</span></label>
              ))}</div>
            </fieldset>
          )}
          <div><button className="btn btn-primary" disabled={busy || !changed} type="submit">Save details</button></div>
        </form>
      )}
    </Dialog>
  );
}
