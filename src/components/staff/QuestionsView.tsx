import { FileUp, Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

import QuestionPicture from "@/components/QuestionPicture";
import ImportQuestions from "@/components/staff/ImportQuestions";
import QuestionForm, { DIFFICULTY_LABEL, type QuestionInput } from "@/components/staff/QuestionForm";
import type { Save } from "@/components/staff/shared";
import { Empty } from "@/components/ui";
import { LETTERS, plural } from "@/lib/exam";
import { inScope, SCOPES, type Scope } from "@/lib/levels";
import { messageOf, request } from "@/lib/request";
import { subjectOf, subjectsIn, topicsIn, typeOf } from "@/lib/subjects";
import type { DashboardData, Question } from "@/lib/types";

const ANY = "any";
const PAGE = 20;

export default function QuestionsView({ data, onSave, questions }: { data: DashboardData; onSave: Save; questions: Question[] }) {
  const isOwner = data.me.role === "owner";
  const canEdit = (question: Question) => Boolean(question.orgId) && (isOwner || question.createdBy === data.me.id);
  const names = new Map(data.staff.map((person) => [person.id, person.name]));
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState(ANY);
  const [scope, setScope] = useState<Scope | typeof ANY>(ANY);
  const [topic, setTopic] = useState(ANY);
  const [type, setType] = useState(ANY);
  const [source, setSource] = useState(ANY);
  const [limit, setLimit] = useState(PAGE);
  const [editing, setEditing] = useState<Question | "new" | null>(null);
  const [importing, setImporting] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const forClass = scope === ANY ? questions : questions.filter((question) => inScope(question, scope));
  const inSubject = forClass.filter((question) => subject === ANY || subjectOf(question) === subject);
  // Hundreds of topics share the bank, so they are listed once a subject is chosen.
  const topics = subject === ANY ? [] : topicsIn(forClass, subject);
  const needle = search.trim().toLowerCase();
  const shown = inSubject.filter((question) =>
    (topic === ANY || question.topic === topic) &&
    (type === ANY || typeOf(question) === type) &&
    (source === ANY || (source === "own") === Boolean(question.orgId)) &&
    (!needle || `${question.prompt} ${question.topic} ${question.level ?? ""} ${question.id}`.toLowerCase().includes(needle)),
  );
  const hidden = questions.filter((question) => !question.active).length;
  const own = questions.filter((question) => question.orgId).length;
  const change = async (id: string, action: () => Promise<unknown>, done?: string) => {
    setBusyId(id);
    setError("");
    try {
      await onSave(action, done);
    } catch (reason) {
      setError(messageOf(reason));
    }
    setBusyId("");
    setDeletingId("");
  };
  const url = (question: Question) => `/api/staff/questions/${encodeURIComponent(question.id)}`;
  const filter = (apply: () => void) => { apply(); setLimit(PAGE); };

  return (
    <>
      <header className="page-head">
        <div><h1>Question bank</h1><p>{plural(questions.length, "question")} across {plural(subjectsIn(questions).length, "subject")}, {own} written by {data.organization.name}{hidden ? `. ${hidden} kept out of practice` : ""}. Your own questions stay private to you.</p></div>
        <div className="button-row">
          <button className="btn btn-outline" onClick={() => setImporting(true)} type="button"><FileUp aria-hidden="true" size={19} /> Import questions</button>
          <button className="btn btn-primary" onClick={() => setEditing("new")} type="button"><Plus aria-hidden="true" size={20} /> Write a question</button>
        </div>
      </header>
      <section className="panel panel-flush">
        <div className="toolbar toolbar-filters">
          <input aria-label="Search questions" className="input" onChange={(event) => filter(() => setSearch(event.target.value))} placeholder="Search questions" type="search" value={search} />
          <select aria-label="Class" className="input" onChange={(event) => filter(() => { setScope(event.target.value as Scope | typeof ANY); setTopic(ANY); })} value={scope}>
            <option value={ANY}>All classes</option>{SCOPES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
          <select aria-label="Subject" className="input" onChange={(event) => filter(() => { setSubject(event.target.value); setTopic(ANY); })} value={subject}>
            <option value={ANY}>All subjects</option>{subjectsIn(questions).map((item) => <option key={item}>{item}</option>)}
          </select>
          <select aria-label="Topic" className="input" disabled={subject === ANY} onChange={(event) => filter(() => setTopic(event.target.value))} value={topic}>
            <option value={ANY}>All topics</option>{topics.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select aria-label="Section" className="input" onChange={(event) => filter(() => setType(event.target.value))} value={type}>
            <option value={ANY}>All sections</option><option value="mcq">Objective</option><option value="theory">Theory</option>
          </select>
          <select aria-label="Source" className="input" onChange={(event) => filter(() => setSource(event.target.value))} value={source}>
            <option value={ANY}>All sources</option><option value="own">Written by us</option><option value="built-in">Built in</option>
          </select>
        </div>
        {error && <p className="form-error panel-pad" role="alert">{error}</p>}
        {shown.length ? (
          <>
            <ul className="bank">
              {shown.slice(0, limit).map((question) => (
                <li className={question.active ? "" : "bank-hidden"} key={question.id}>
                  <div className="review-head">
                    <span>{question.level && `${question.level} · `}{subjectOf(question)} · {question.topic}</span>
                    <span className="review-tags">
                      {!question.active && <span className="tag tag-building">{question.orgId ? "Exams only" : "Kept out of practice"}</span>}
                      {question.orgId && <span className="tag">{question.createdBy === data.me.id ? "Written by you" : names.get(question.createdBy ?? "") ? `Written by ${names.get(question.createdBy ?? "")}` : "Written by a colleague"}</span>}
                      <span className="tag">{DIFFICULTY_LABEL[question.difficulty ?? "average"]}</span>
                      {typeOf(question) === "theory" && <span className="tag">{plural(question.marks ?? 1, "mark")}</span>}
                    </span>
                  </div>
                  <p className="exam-text review-prompt">{question.prompt}</p>
                  <QuestionPicture image={question.image} />
                  {typeOf(question) === "mcq" && (
                    <ol className="bank-options">
                      {question.options?.map((option, index) => (
                        <li key={index}>
                          <span className={`bubble ${index === question.correctIndex ? "bubble-shaded" : ""}`}>{LETTERS[index]}</span>
                          <span className="exam-text">{option}{index === question.correctIndex && <span className="sr-only"> (correct)</span>}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                  <div className="bank-foot">
                    <details><summary>{typeOf(question) === "theory" ? "Mark scheme" : "Working"}</summary><p className="exam-text">{question.working || "None given."}</p></details>
                    <div className="button-row">
                      {canEdit(question) && (
                        <>
                          <button className="btn btn-small btn-danger" disabled={busyId === question.id} onClick={() => deletingId === question.id ? void change(question.id, () => request(url(question), "DELETE"), "Question deleted.") : setDeletingId(question.id)} type="button">{deletingId === question.id ? "Yes, delete" : "Delete"}</button>
                          <button className="btn btn-small btn-outline" onClick={() => setEditing(question)} type="button">Edit</button>
                        </>
                      )}
                      {(question.orgId ? canEdit(question) : isOwner) && (
                        <button className="btn btn-small btn-outline" disabled={busyId === question.id} onClick={() => void change(question.id, () => request(url(question), "PATCH", { active: !question.active }))} type="button">{question.active ? "Keep out of practice" : "Allow in practice"}</button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {shown.length > limit && <div className="more"><button className="btn btn-outline" onClick={() => setLimit(limit + PAGE)} type="button">Show more ({shown.length - limit} left)</button></div>}
          </>
        ) : <Empty title="No questions match">Try fewer filters or a different search.</Empty>}
      </section>
      <AnimatePresence>{importing && <ImportQuestions onClose={() => setImporting(false)} onSave={onSave} questions={questions} />}</AnimatePresence>
      <AnimatePresence>
        {editing && (
          <QuestionForm
            onClose={() => setEditing(null)}
            onSubmit={async (input: QuestionInput) => {
              await onSave(
                () => editing === "new" ? request("/api/staff/questions", "POST", input) : request(url(editing), "PUT", input),
                editing === "new" ? "Question added." : "Question saved.",
              );
            }}
            question={editing === "new" ? undefined : editing}
            questions={questions}
          />
        )}
      </AnimatePresence>
    </>
  );
}
