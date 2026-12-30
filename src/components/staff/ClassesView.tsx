import { Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

import type { Save } from "@/components/staff/shared";
import { Dialog, Empty } from "@/components/ui";
import { plural } from "@/lib/exam";
import { guessLevel, LEVELS, levelOf } from "@/lib/levels";
import { messageOf, request } from "@/lib/request";
import type { ClassGroup, DashboardData, Level } from "@/lib/types";

export default function ClassesView({ data, onSave, onStudents }: { data: DashboardData; onSave: Save; onStudents: (classId: string) => void }) {
  const [editing, setEditing] = useState<ClassGroup | "new" | null>(null);
  const isOwner = data.me.role === "owner";
  const names = new Map(data.staff.map((person) => [person.id, person.name]));
  return (
    <>
      <header className="page-head">
        <div><h1>Classes</h1><p>{isOwner ? "Group students, and choose who teaches each group. Exams are set for classes." : "The classes you teach. The account owner decides who teaches what."}</p></div>
        {isOwner && <button className="btn btn-primary" onClick={() => setEditing("new")} type="button"><Plus aria-hidden="true" size={20} /> New class</button>}
      </header>
      {data.classes.length ? (
        <div className="cards">
          {data.classes.map((item) => {
            const teachers = item.teacherIds.flatMap((id) => names.get(id) ?? []);
            const students = data.students.filter((student) => student.status === "active" && student.classIds.includes(item.id)).length;
            const exams = data.exams.filter((exam) => exam.classIds.includes(item.id)).length;
            return (
              <article className="panel card" key={item.id}>
                <h2>{item.name}</h2>
                <dl>
                  <div><dt>Year</dt><dd>{levelOf(item) ?? "Mixed"}</dd></div>
                  <div><dt>Students</dt><dd className="num">{students}</dd></div>
                  <div><dt>{isOwner ? "Exams set" : "Exams you’ve set"}</dt><dd className="num">{exams}</dd></div>
                  {isOwner && <div><dt>Taught by</dt><dd>{teachers.length ? teachers.join(", ") : <span className="tag tag-building">Nobody yet</span>}</dd></div>}
                </dl>
                <div className="card-actions">
                  <button className="btn btn-small btn-outline" onClick={() => onStudents(item.id)} type="button">{students ? "See students" : "Add students"}</button>
                  {isOwner && <button aria-label={`Edit ${item.name}`} className="btn btn-small btn-outline" onClick={() => setEditing(item)} type="button">Edit</button>}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="panel">
          {isOwner
            ? <Empty action={<button className="btn btn-primary" onClick={() => setEditing("new")} type="button">Create a class</button>} title="No classes yet">A class can be a year group, a set or a subject, such as SS3 Science. A student can be in more than one.</Empty>
            : <Empty title="You don’t teach a class yet">Ask the account owner to add you to a class. Its students then appear here.</Empty>}
        </section>
      )}
      <AnimatePresence>{editing && <ClassForm data={data} group={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} onSave={onSave} />}</AnimatePresence>
    </>
  );
}

function ClassForm({ data, group, onClose, onSave }: { data: DashboardData; group?: ClassGroup; onClose: () => void; onSave: Save }) {
  const [name, setName] = useState(group?.name ?? "");
  // Follows the name until someone chooses.
  const [chosen, setChosen] = useState<Level | "" | undefined>(group ? levelOf(group) ?? "" : undefined);
  const level = chosen ?? guessLevel(name) ?? "";
  const [teacherIds, setTeacherIds] = useState<string[]>(group?.teacherIds ?? []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const run = async (action: () => Promise<unknown>, done: string) => {
    setBusy(true);
    setError("");
    try {
      await onSave(action, done);
      onClose();
    } catch (reason) {
      setError(messageOf(reason));
      setBusy(false);
      setDeleting(false);
    }
  };
  const url = group ? `/api/staff/classes/${group.id}` : "/api/staff/classes";
  return (
    <Dialog description="Teachers see the students in their classes and can set exams for them." onClose={onClose} title={group ? `Edit ${group.name}` : "New class"}>
      <form className="form" onSubmit={(event) => { event.preventDefault(); void run(() => request(url, group ? "PATCH" : "POST", { name, teacherIds, level: level || null }), group ? "Class saved." : `${name.trim()} created.`); }}>
        <div className="field"><label htmlFor="class-name">Class name</label><input autoFocus={!group} className="input" id="class-name" maxLength={80} onChange={(event) => setName(event.target.value)} placeholder="SS3 Science" required value={name} /></div>
        <div className="field">
          <label htmlFor="class-level">Year</label>
          <select className="input" id="class-level" onChange={(event) => setChosen(event.target.value as Level | "")} value={level}><option value="">Mixed or not a school year</option>{LEVELS.map((item) => <option key={item}>{item}</option>)}</select>
          <small>Practice and new exams start with questions for this year.</small>
        </div>
        <fieldset>
          <legend>Who teaches this class?</legend>
          <div className="checks">
            {data.staff.map((person) => (
              <label className="check" key={person.id}>
                <input checked={teacherIds.includes(person.id)} onChange={(event) => setTeacherIds(event.target.checked ? [...teacherIds, person.id] : teacherIds.filter((id) => id !== person.id))} type="checkbox" />
                <span>{person.name}{person.id === data.me.id && " (you)"}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          {group && <button className="btn btn-danger push-left" disabled={busy} onClick={() => deleting ? void run(() => request(url, "DELETE"), `${group.name} deleted. Its students are still enrolled.`) : setDeleting(true)} type="button">{deleting ? `Yes, delete ${group.name}` : "Delete class"}</button>}
          <button className="btn btn-outline" onClick={onClose} type="button">Cancel</button>
          <button className="btn btn-primary" disabled={busy} type="submit">{group ? "Save class" : "Create class"}</button>
        </div>
        {group && deleting && <p className="hint">{plural(data.students.filter((student) => student.classIds.includes(group.id)).length, "student")} will leave this class but stay enrolled.</p>}
      </form>
    </Dialog>
  );
}
