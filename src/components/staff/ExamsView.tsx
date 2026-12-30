import { ArrowLeft, Download, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { Count } from "@/components/motion";
import AttemptTags from "@/components/staff/AttemptTags";
import ExamEditor from "@/components/staff/ExamEditor";
import { CollectButton } from "@/components/staff/LiveView";
import { classNames, downloadCsv, RESULT_HEADINGS, resultCells, stageOf, timeLeft, type ExamStage, type Save } from "@/components/staff/shared";
import { Empty, Person, ScoreTag } from "@/components/ui";
import { averageOf, formatDate, percentOf, plural } from "@/lib/exam";
import { messageOf, request } from "@/lib/request";
import type { AttemptSummary, DashboardData, ExamSummary, Question } from "@/lib/types";

/** What the Exams tab is showing. Kept by the dashboard, so other tabs can open an exam. */
export type ExamScreen = { name: "list" } | { name: "detail"; id: string } | { name: "edit"; id?: string; copyOf?: string };

const STAGE_TAG: Record<ExamStage, string> = { Draft: "tag", Scheduled: "tag tag-building", Open: "tag tag-strong", Closed: "tag" };
const STAGES: ExamStage[] = ["Open", "Scheduled", "Draft", "Closed"];

export default function ExamsView({ bank, data, now, onOpen, onSave, onScreen, screen }: {
  bank: Question[];
  data: DashboardData;
  now: number;
  onOpen: (attemptId: string) => void;
  onSave: Save;
  onScreen: (screen: ExamScreen) => void;
  screen: ExamScreen;
}) {
  const find = (id?: string) => data.exams.find((exam) => exam.id === id);
  if (screen.name === "edit") {
    return (
      <ExamEditor
        bank={bank}
        copy={Boolean(screen.copyOf)}
        data={data}
        exam={find(screen.id ?? screen.copyOf)}
        key={screen.id ?? screen.copyOf ?? "new"}
        onClose={() => onScreen(screen.id ? { name: "detail", id: screen.id } : { name: "list" })}
        onSave={onSave}
        onSaved={(id) => onScreen({ name: "detail", id })}
      />
    );
  }
  const open = screen.name === "detail" ? find(screen.id) : undefined;
  if (open) return <ExamDetail data={data} exam={open} key={open.id} now={now} onOpen={onOpen} onSave={onSave} onScreen={onScreen} />;

  const canSet = data.classes.length > 0;
  const creator = new Map(data.staff.map((person) => [person.id, person.name]));
  const sorted = [...data.exams].sort((first, second) => STAGES.indexOf(stageOf(first, now)) - STAGES.indexOf(stageOf(second, now)));
  return (
    <>
      <header className="page-head">
        <div><h1>Exams</h1><p>Set an exam for your classes. Only their students can sit it, once each, between the times you choose.</p></div>
        {canSet && <button className="btn btn-primary" onClick={() => onScreen({ name: "edit" })} type="button"><Plus aria-hidden="true" size={20} /> Set an exam</button>}
      </header>
      <section className="panel panel-flush">
        {sorted.length ? (
          <ul className="rows">
            {sorted.map((exam) => {
              const stage = stageOf(exam, now);
              const expected = data.students.filter((student) => student.status === "active" && student.classIds.some((id) => exam.classIds.includes(id))).length;
              return (
                <li key={exam.id}><button className="row" onClick={() => onScreen({ name: "detail", id: exam.id })} type="button">
                  <span className="row-main">
                    <strong>{exam.title}</strong>
                    <small>{exam.subject} · {classNames(data, exam.classIds) || "No class yet"} · {plural(exam.questionIds.length, "question")}, {plural(exam.durationMinutes, "minute")}{data.me.role === "owner" && exam.createdBy !== data.me.id && ` · set by ${creator.get(exam.createdBy) ?? "a former teacher"}`}</small>
                    <small>{stage === "Closed" ? `Closed ${formatDate(exam.closesAt)}` : stage === "Open" ? `Open until ${formatDate(exam.closesAt)}` : `Opens ${formatDate(exam.opensAt)}`}</small>
                  </span>
                  {(stage === "Open" || stage === "Closed") && <span className="hint num">{exam.sat} of {Math.max(expected, exam.sat)} started</span>}
                  <span className={STAGE_TAG[stage]}>{stage}</span>
                </button></li>
              );
            })}
          </ul>
        ) : canSet
          ? <Empty action={<button className="btn btn-primary" onClick={() => onScreen({ name: "edit" })} type="button">Set your first exam</button>} title="No exams set yet">Choose questions from the bank or write your own, pick a class, and say when it opens.</Empty>
          : <Empty title="You need a class first">{data.me.role === "owner" ? "Create a class and add students to it. You can then set them an exam." : "Ask the account owner to add you to a class. You can then set its students an exam."}</Empty>}
      </section>
    </>
  );
}

type ExamResults = { attempts: AttemptSummary[]; roster: { id: string; name: string }[] };

function ExamDetail({ data, exam, now, onOpen, onSave, onScreen }: {
  data: DashboardData;
  exam: ExamSummary;
  now: number;
  onOpen: (attemptId: string) => void;
  onSave: Save;
  onScreen: (screen: ExamScreen) => void;
}) {
  const [results, setResults] = useState<ExamResults | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const stage = stageOf(exam, now);

  // Reloads with the dashboard, so marking or collecting shows up here at once.
  useEffect(() => {
    let cancelled = false;
    const load = () => request<ExamResults>(`/api/staff/exams/${exam.id}`)
      .then((found) => { if (!cancelled) { setResults(found); setError(""); } })
      .catch((reason: unknown) => { if (!cancelled) setError(messageOf(reason)); });
    void load();
    const timer = window.setInterval(() => void load(), 15000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [data, exam.id]);

  const attemptBy = new Map(results?.attempts.map((attempt) => [attempt.studentId, attempt]));
  const finished = results?.attempts.filter((attempt) => attempt.status === "completed") ?? [];
  const average = averageOf(finished);
  const toMark = finished.filter((attempt) => attempt.markingStatus === "pending").length;
  const exportResults = () => downloadCsv(exam.title, [
    ["Student", ...RESULT_HEADINGS],
    ...(results?.roster ?? []).map((student) => {
      const attempt = attemptBy.get(student.id);
      if (attempt?.status === "completed") return [student.name, ...resultCells(attempt)];
      return [student.name, "", "", "", attempt ? "Not submitted" : "Not started", "", "", ""];
    }),
  ]);

  return (
    <>
      <button className="link back" onClick={() => onScreen({ name: "list" })} type="button"><ArrowLeft aria-hidden="true" size={18} /> All exams</button>
      <header className="page-head">
        <div>
          <h1>{exam.title}</h1>
          <p>{exam.subject} · {classNames(data, exam.classIds) || "No class yet"} · {plural(exam.questionIds.length, "question")}, {plural(exam.durationMinutes, "minute")}</p>
          <p><span className={STAGE_TAG[stage]}>{stage}</span> {formatDate(exam.opensAt)} to {formatDate(exam.closesAt)}</p>
        </div>
        <div className="button-row">
          <button className="btn btn-outline" onClick={() => onScreen({ name: "edit", copyOf: exam.id })} type="button">Copy to a new exam</button>
          <button className="btn btn-primary" onClick={() => onScreen({ name: "edit", id: exam.id })} type="button">{stage === "Draft" ? "Continue editing" : "Edit"}</button>
        </div>
      </header>
      {error && <p className="form-error" role="alert">{error}</p>}
      {results && stage !== "Draft" && (
        <>
          <div className="stats">
            <div className="stat"><span>Submitted</span><strong className="num"><Count value={finished.length} /></strong><small>of {plural(results.roster.length, "student")}</small></div>
            <div className="stat"><span>Average score</span><strong className="num">{average === null ? "–" : <Count suffix="%" value={average} />}</strong></div>
            <div className="stat"><span>Waiting to be marked</span><strong className="num"><Count value={toMark} /></strong></div>
          </div>
          <section className="panel panel-flush">
            <div className="toolbar toolbar-end"><button className="btn btn-outline" disabled={!results.roster.length} onClick={exportResults} type="button"><Download aria-hidden="true" size={18} /> Export class list</button></div>
            {results.roster.length ? (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Student</th><th>Score</th><th>Notes</th><th>Submitted</th><th><span className="sr-only">Actions</span></th></tr></thead>
                  <tbody>
                    {results.roster.map((student) => {
                      const attempt = attemptBy.get(student.id);
                      const done = attempt?.status === "completed";
                      const sitting = attempt && !done && timeLeft(attempt, now) > 0;
                      const pending = attempt?.markingStatus === "pending";
                      return (
                        <tr key={student.id}>
                          <td><Person name={student.name} /></td>
                          <td data-label="Score">{done ? <ScoreTag percent={percentOf(attempt)} /> : attempt
                            ? sitting ? <span className="tag tag-strong">Sitting now</span> : <span className="tag tag-weak">Didn’t submit</span>
                            : <span className="hint">{stage === "Closed" ? "Didn’t sit it" : "Not started"}</span>}</td>
                          <td data-label="Notes">{attempt ? <AttemptTags attempt={attempt} /> : null}</td>
                          <td data-label="Submitted">{done ? formatDate(attempt.submittedAt ?? attempt.createdAt) : ""}</td>
                          <td>{done
                            ? <button aria-label={`${pending ? "Mark" : "Review"} ${student.name}`} className={`btn btn-small ${pending ? "btn-primary" : "btn-outline"}`} onClick={() => onOpen(attempt.id)} type="button">{pending ? "Mark" : "Review"}</button>
                            : attempt && !sitting && <CollectButton attemptId={attempt.id} name={student.name} onSave={onSave} />}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : <Empty title="No students in this class">Add students to the class and they can sit this exam.</Empty>}
          </section>
        </>
      )}
      {stage === "Draft" && <section className="panel"><p>This exam is a draft, so students can’t see it. Publish it when it’s ready.</p></section>}
      {exam.sat === 0 && (
        <div className="exam-delete">
          <button className="btn btn-danger btn-small" onClick={async () => {
            if (!deleting) return setDeleting(true);
            try {
              await onSave(() => request(`/api/staff/exams/${exam.id}`, "DELETE"), `${exam.title} deleted.`);
              onScreen({ name: "list" });
            } catch (reason) {
              setError(messageOf(reason));
              setDeleting(false);
            }
          }} type="button">{deleting ? "Yes, delete this exam" : "Delete exam"}</button>
        </div>
      )}
    </>
  );
}
