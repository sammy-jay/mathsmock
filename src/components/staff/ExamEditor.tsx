import { ArrowLeft, Plus, Shuffle } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";

import { Pill } from "@/components/motion";
import QuestionForm from "@/components/staff/QuestionForm";
import type { Save } from "@/components/staff/shared";
import { Empty } from "@/components/ui";
import { formatDate, pick, plural } from "@/lib/exam";
import { inScope, levelOf, SCOPES, type Scope } from "@/lib/levels";
import { messageOf, request } from "@/lib/request";
import { subjectOf, subjectsIn, topicsIn, typeOf } from "@/lib/subjects";
import type { DashboardData, ExamInput, ExamSummary, Level, Question } from "@/lib/types";

const ANY = "any";
const MAX_QUESTIONS = 100;
const PAGE = 30;
const DAY = 86_400_000;

/** The value a datetime-local input expects, in the teacher's own time zone. */
function toLocal(iso: string): string {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
const fromLocal = (value: string): string => (value ? new Date(value).toISOString() : "");

function startingPoint(bank: Question[], data: DashboardData, exam: ExamSummary | undefined, copy: boolean): ExamInput {
  // The next full hour, for a day: an ordinary first guess that is easy to change.
  const opens = new Date(Math.ceil(Date.now() / 3_600_000) * 3_600_000);
  const dates = { opensAt: opens.toISOString(), closesAt: new Date(opens.getTime() + DAY).toISOString() };
  if (exam) {
    const { title, subject, instructions, questionIds, classIds, durationMinutes, opensAt, closesAt, warningLimit, autoSubmitOnWarnings, fullscreenRequired, shuffleQuestions, shuffleOptions, release, showSolutions, status } = exam;
    const same = { title, subject, instructions, questionIds, classIds, durationMinutes, opensAt, closesAt, warningLimit, autoSubmitOnWarnings, fullscreenRequired, shuffleQuestions, shuffleOptions, release, showSolutions, status };
    return copy ? { ...same, title: `${title} (copy)`.slice(0, 120), classIds: [], ...dates, status: "draft" } : same;
  }
  const { warningLimit, autoSubmitOnWarnings, fullscreenRequired } = data.organization.settings;
  return {
    title: "", subject: subjectsIn(bank)[0] ?? "", instructions: "", questionIds: [],
    classIds: data.classes.length === 1 ? [data.classes[0].id] : [],
    durationMinutes: 40, ...dates, warningLimit, autoSubmitOnWarnings, fullscreenRequired,
    shuffleQuestions: true, shuffleOptions: true, release: "closed", showSolutions: true, status: "draft",
  };
}

export default function ExamEditor({ bank, copy, data, exam, onClose, onSave, onSaved }: {
  bank: Question[];
  copy: boolean;
  data: DashboardData;
  exam?: ExamSummary;
  onClose: () => void;
  onSave: Save;
  onSaved: (id: string) => void;
}) {
  const [draft, setDraft] = useState(() => startingPoint(bank, data, exam, copy));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const existing = copy ? undefined : exam;
  const locked = Boolean(existing?.sat);
  const published = existing?.status === "published";
  const set = (change: Partial<ExamInput>) => setDraft((current) => ({ ...current, ...change }));

  const chosen = draft.questionIds.flatMap((id) => bank.find((question) => question.id === id) ?? []);
  const marks = chosen.reduce((sum, question) => sum + (typeOf(question) === "theory" ? question.marks ?? 1 : 1), 0);
  const inPractice = chosen.filter((question) => question.active).length;
  const students = data.students.filter((student) => student.status === "active" && student.classIds.some((id) => draft.classIds.includes(id))).length;
  const hasTheory = chosen.some((question) => typeOf(question) === "theory");

  const save = async (status: ExamInput["status"]) => {
    setSaving(true);
    setError("");
    try {
      const { exam: saved } = await onSave(
        () => request<{ exam: ExamSummary }>(existing ? `/api/staff/exams/${existing.id}` : "/api/staff/exams", existing ? "PUT" : "POST", { ...draft, status }),
        status === "draft" ? "Draft saved. Students can’t see it yet." : published ? "Exam saved." : `Published. Students can start it from ${formatDate(draft.opensAt)}.`,
      );
      onSaved(saved.id);
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };

  return (
    <>
      <button className="link back" onClick={onClose} type="button"><ArrowLeft aria-hidden="true" size={18} /> {existing ? "Back without saving" : "All exams"}</button>
      <header className="page-head"><div><h1>{existing ? `Edit ${existing.title}` : copy ? "Copy an exam" : "Set an exam"}</h1>{locked && <p>Students have started this exam, so its questions, length and rules can’t change.</p>}</div></header>
      <form className="exam-editor" onSubmit={(event) => { event.preventDefault(); void save("published"); }}>
        <section className="panel form">
          <h2>The paper</h2>
          <div className="form-pair">
            <div className="field"><label htmlFor="e-title">Title</label><input className="input" id="e-title" maxLength={120} onChange={(event) => set({ title: event.target.value })} placeholder="First term mock exam" required value={draft.title} /></div>
            <div className="field">
              <label htmlFor="e-subject">Subject</label>
              <select className="input" disabled={locked || chosen.length > 0} id="e-subject" onChange={(event) => set({ subject: event.target.value })} value={draft.subject}>
                {[...new Set([...subjectsIn(bank), draft.subject])].map((subject) => <option key={subject}>{subject}</option>)}
              </select>
              {chosen.length > 0 && !locked && <small>Take out the chosen questions to change the subject.</small>}
            </div>
          </div>
          <div className="field"><label htmlFor="e-instructions">Instructions (optional)</label><textarea className="input" id="e-instructions" maxLength={2000} onChange={(event) => set({ instructions: event.target.value })} placeholder="Answer all questions. Calculators are not allowed." rows={3} value={draft.instructions} /><small>Students read this before they start.</small></div>
        </section>

        <QuestionPicker data={data} questions={bank} draft={draft} locked={locked} marks={marks} onChange={(questionIds) => set({ questionIds })} onSave={onSave} />
        {inPractice > 0 && !locked && (
          <p className="hint-warning">{plural(inPractice, "chosen question")} can also come up in practice, so students may have seen {inPractice === 1 ? "it" : "them"}. For a fresh paper, write your own questions and leave them out of practice.</p>
        )}

        <section className="panel form">
          <h2>Who and when</h2>
          <fieldset>
            <legend>Classes</legend>
            <div className="checks">
              {data.classes.map((item) => (
                <label className="check" key={item.id}>
                  <input checked={draft.classIds.includes(item.id)} onChange={(event) => set({ classIds: event.target.checked ? [...draft.classIds, item.id] : draft.classIds.filter((id) => id !== item.id) })} type="checkbox" />
                  <span>{item.name}</span>
                </label>
              ))}
            </div>
            <p className="hint" style={{ marginTop: 10 }}>{draft.classIds.length ? `${plural(students, "student")} can sit this exam.` : "Nobody can sit it until you choose a class."}</p>
          </fieldset>
          <div className="form-three">
            <div className="field"><label htmlFor="e-opens">Opens</label><input className="input" id="e-opens" onChange={(event) => set({ opensAt: fromLocal(event.target.value) })} required type="datetime-local" value={draft.opensAt && toLocal(draft.opensAt)} /></div>
            <div className="field"><label htmlFor="e-closes">Closes</label><input className="input" id="e-closes" onChange={(event) => set({ closesAt: fromLocal(event.target.value) })} required type="datetime-local" value={draft.closesAt && toLocal(draft.closesAt)} /></div>
            <div className="field"><label htmlFor="e-minutes">Time allowed, in minutes</label><input className="input" disabled={locked} id="e-minutes" max={300} min={1} onChange={(event) => set({ durationMinutes: event.target.valueAsNumber || 0 })} required type="number" value={draft.durationMinutes || ""} /></div>
          </div>
          <p className="hint">Each student’s time starts when they press Start, and ends at the closing time at the latest. Someone who starts just before closing gets less time.</p>
        </section>

        <section className="panel form">
          <h2>Results</h2>
          <div className="field">
            <label htmlFor="e-release">Students see their score</label>
            <select className="input" id="e-release" onChange={(event) => set({ release: event.target.value as ExamInput["release"] })} value={draft.release}>
              <option value="closed">After the exam closes</option>
              <option value="submitted">As soon as they submit</option>
            </select>
            <small>{draft.release === "submitted" ? "Someone who finishes early could pass on the questions while others are still to start." : "Nobody can pass on questions or answers while the exam is open."}{hasTheory && " Written answers show a score once you’ve marked them."}</small>
          </div>
          <Switch checked={draft.showSolutions} copy="Students see the correct answers and working along with their score." onChange={(showSolutions) => set({ showSolutions })} title="Show solutions" />
        </section>

        <section className="panel form">
          <h2>Exam rules</h2>
          <fieldset className="form" disabled={locked}>
            <div className="field"><label htmlFor="e-warnings">Warning limit</label><input className="input input-short" id="e-warnings" max={10} min={1} onChange={(event) => set({ warningLimit: event.target.valueAsNumber || 0 })} required type="number" value={draft.warningLimit || ""} /><small>Switching to another tab or app is one warning.</small></div>
            <Switch checked={draft.autoSubmitOnWarnings} copy="The exam is handed in as it stands when a student reaches the limit." onChange={(autoSubmitOnWarnings) => set({ autoSubmitOnWarnings })} title="Submit at the warning limit" />
            <Switch checked={draft.fullscreenRequired} copy="Leaving full screen counts as a warning." onChange={(fullscreenRequired) => set({ fullscreenRequired })} title="Require full screen" />
            <Switch checked={draft.shuffleQuestions} copy="Each student gets the questions in a different order." onChange={(shuffleQuestions) => set({ shuffleQuestions })} title="Shuffle questions" />
            <Switch checked={draft.shuffleOptions} copy="Options A to D come in a different order for each student." onChange={(shuffleOptions) => set({ shuffleOptions })} title="Shuffle options" />
          </fieldset>
        </section>

        <div className="editor-foot">
          <p>{plural(chosen.length, "question")}, {plural(marks, "mark")}</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          {!locked && <button className="btn btn-outline" disabled={saving || !draft.title.trim()} onClick={() => void save("draft")} type="button">{published ? "Turn back into a draft" : "Save as draft"}</button>}
          <button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Saving…" : published ? "Save changes" : "Publish exam"}</button>
        </div>
      </form>
    </>
  );
}

export function Switch({ checked, copy, onChange, title }: { checked: boolean; copy: string; onChange: (checked: boolean) => void; title: string }) {
  return (
    <label className="switch">
      <span><strong>{title}</strong><small>{copy}</small></span>
      <input checked={checked} onChange={(event) => onChange(event.target.checked)} role="switch" type="checkbox" />
    </label>
  );
}

function QuestionPicker({ data, draft, locked, marks, onChange, onSave, questions }: {
  data: DashboardData;
  draft: ExamInput;
  locked: boolean;
  marks: number;
  onChange: (questionIds: string[]) => void;
  onSave: Save;
  questions: Question[];
}) {
  const [show, setShow] = useState<"all" | "chosen">(draft.questionIds.length ? "chosen" : "all");
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState(ANY);
  const [type, setType] = useState(ANY);
  const [source, setSource] = useState(ANY);
  const [scope, setScope] = useState<Scope | typeof ANY | null>(null); // null follows the classes below
  const [limit, setLimit] = useState(PAGE);
  const [count, setCount] = useState(10);
  const [writing, setWriting] = useState(false);
  const { questionIds, subject } = draft;
  const whole = questions.filter((question) => subjectOf(question) === subject);
  const byId = new Map(questions.map((question) => [question.id, question]));
  // The year of the classes sitting it, or of every class this teacher has until some are chosen.
  const years = new Set(data.classes.filter((item) => !draft.classIds.length || draft.classIds.includes(item.id)).map(levelOf));
  const [year] = years;
  const suggested = years.size === 1 && year && whole.some((question) => question.level === year) ? year : ANY;
  const showing = scope ?? suggested;
  const bank = showing === ANY ? whole : whole.filter((question) => inScope(question, showing));
  const topics = topicsIn(bank, subject);
  const inTopic = topics.includes(topic) ? topic : ANY;
  const needle = search.trim().toLowerCase();
  const matches = (question: Question) =>
    (inTopic === ANY || question.topic === inTopic) &&
    (type === ANY || typeOf(question) === type) &&
    (source === ANY || (source === "own") === Boolean(question.orgId)) &&
    (!needle || `${question.prompt} ${question.topic}`.toLowerCase().includes(needle));
  const listed = locked || show === "chosen" ? questionIds.flatMap((id) => byId.get(id) ?? []) : bank.filter(matches);
  const spare = bank.filter((question) => matches(question) && !questionIds.includes(question.id));
  const room = MAX_QUESTIONS - questionIds.length;
  const toggle = (id: string) => onChange(questionIds.includes(id) ? questionIds.filter((item) => item !== id) : [...questionIds, id].slice(0, MAX_QUESTIONS));

  return (
    <section className="panel panel-flush">
      <div className="panel-pad panel-head">
        <div><h2>Questions</h2><p>{plural(questionIds.length, "question")} chosen, {plural(marks, "mark")}</p></div>
        {!locked && (
          <div className="button-row">
            <div aria-label="Which questions to list" className="segments" role="group">
              <button aria-pressed={show === "all"} onClick={() => setShow("all")} type="button">{show === "all" && <Pill group="bank-list" />}Question bank</button>
              <button aria-pressed={show === "chosen"} onClick={() => setShow("chosen")} type="button">{show === "chosen" && <Pill group="bank-list" />}Chosen <span className="num">{questionIds.length}</span></button>
            </div>
            <button className="btn btn-outline" onClick={() => setWriting(true)} type="button"><Plus aria-hidden="true" size={18} /> Write a question</button>
          </div>
        )}
      </div>
      {!locked && show === "all" && (
        <>
          <div className="toolbar toolbar-top toolbar-filters">
            <input aria-label="Search questions" className="input" onChange={(event) => { setSearch(event.target.value); setLimit(PAGE); }} onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }} placeholder="Search questions" type="search" value={search} />
            <select aria-label="Class" className="input" onChange={(event) => { setScope(event.target.value as Scope | typeof ANY); setLimit(PAGE); }} value={showing}><option value={ANY}>All classes</option>{SCOPES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}</select>
            <select aria-label="Topic" className="input" onChange={(event) => { setTopic(event.target.value); setLimit(PAGE); }} value={inTopic}><option value={ANY}>All topics</option>{topics.map((item) => <option key={item}>{item}</option>)}</select>
            <select aria-label="Section" className="input" onChange={(event) => setType(event.target.value)} value={type}><option value={ANY}>All sections</option><option value="mcq">Objective</option><option value="theory">Theory</option></select>
            <select aria-label="Source" className="input" onChange={(event) => setSource(event.target.value)} value={source}><option value={ANY}>All sources</option><option value="own">Written by us</option><option value="built-in">Built in</option></select>
          </div>
          <div className="toolbar toolbar-random">
            <label htmlFor="e-random">Pick</label>
            <input className="input input-short" id="e-random" max={MAX_QUESTIONS} min={1} onChange={(event) => setCount(event.target.valueAsNumber || 0)} onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }} type="number" value={count || ""} />
            <span>at random from {spare.length} listed and not chosen</span>
            <button className="btn btn-small btn-outline" disabled={!spare.length || !count || !room} onClick={() => onChange([...questionIds, ...pick(spare, Math.min(count, room)).map((question) => question.id)])} type="button"><Shuffle aria-hidden="true" size={17} /> Add</button>
          </div>
        </>
      )}
      {listed.length ? (
        <>
        <ol className="picker">
          {listed.slice(0, show === "chosen" || locked ? undefined : limit).map((question) => {
            const picked = questionIds.includes(question.id);
            const body = (
              <>
                <span className="exam-text">{question.prompt}</span>
                <small>{question.level && `${question.level} · `}{question.topic} · {typeOf(question) === "theory" ? `theory, ${plural(question.marks ?? 1, "mark")}` : `objective, answer: ${question.options?.[question.correctIndex ?? 0]}`}{question.image && " · with a picture"}{question.active && " · also in practice"}</small>
              </>
            );
            return (
              <li key={question.id}>
                {locked ? <div className="check"><span>{body}</span></div> : (
                  <label className="check"><input checked={picked} disabled={!picked && !room} onChange={() => toggle(question.id)} type="checkbox" /><span>{body}</span></label>
                )}
              </li>
            );
          })}
        </ol>
        {!locked && show === "all" && listed.length > limit && <div className="more"><button className="btn btn-outline" onClick={() => setLimit(limit + PAGE)} type="button">Show more ({listed.length - limit} left)</button></div>}
        </>
      ) : <Empty title={show === "chosen" ? "Nothing chosen yet" : "No questions match"}>{show === "chosen" ? "Tick questions in the question bank, or write your own." : "Try fewer filters, or write a question of your own."}</Empty>}
      {writing && createPortal(
        // Outside this page's own form, because forms can't be nested.
        <QuestionForm
          onClose={() => setWriting(false)}
          onSubmit={async (input) => {
            const { question } = await onSave(() => request<{ question: Question }>("/api/staff/questions", "POST", input));
            if (subjectOf(question) === subject && room) { onChange([...questionIds, question.id]); setShow("chosen"); }
          }}
          level={showing.length > 3 ? showing as Level : undefined}
          questions={questions}
          subject={subject}
        />,
        document.body,
      )}
    </section>
  );
}
