import { Check, ChevronRight, ClipboardCheck, MessagesSquare, ShieldAlert } from "lucide-react";
import { useState } from "react";

import type { ExamScreen } from "@/components/staff/ExamsView";
import type { ResultFilters } from "@/components/staff/ResultsView";
import { ATTEMPT_LIMIT, classNames, stageOf, titleOf, type StaffTab } from "@/components/staff/shared";
import { ColumnChart, Empty, ScoreTag, TopicBars } from "@/components/ui";
import { averageOf, formatDate, percentOf, plural, topicScores } from "@/lib/exam";
import { teamLabel } from "@/lib/labels";
import type { DashboardData } from "@/lib/types";

const ALL = "All subjects";
const SHOWN = 6;

export default function OverviewView({
  data,
  now,
  onExam,
  onMessage,
  onOpen,
  onResults,
  onTab,
  sitting,
}: {
  data: DashboardData;
  now: number;
  onExam: (screen: ExamScreen) => void;
  onMessage: (studentId: string) => void;
  onOpen: (attemptId: string) => void;
  onResults: (filters: Partial<ResultFilters>) => void;
  onTab: (tab: StaffTab) => void;
  sitting: number;
}) {
  const [subject, setSubject] = useState(ALL);
  const completed = data.attempts;
  const capped = completed.length >= ATTEMPT_LIMIT;
  const subjects = [...new Set(completed.map((attempt) => attempt.subject))].sort();
  const chosen = completed.filter((attempt) => subject === ALL || attempt.subject === subject);
  const scores = chosen.map(percentOf).filter((score) => score !== null);
  const average = averageOf(chosen);
  const toMark = completed.filter((attempt) => attempt.markingStatus === "pending");
  const warned = completed.filter((attempt) => attempt.warnings >= data.organization.settings.warningLimit);
  const unread = data.messages.filter((message) => message.sender === "student" && !message.read);
  const unreadStudents = [...new Map(unread.map((message) => [message.studentId, message.studentName]))];
  const students = data.students.filter((student) => student.status === "active").length;
  const coming = data.exams
    .filter((exam) => ["Open", "Scheduled"].includes(stageOf(exam, now)))
    .sort((first, second) => first.opensAt.localeCompare(second.opensAt))
    .slice(0, 4);

  const bins = Array.from({ length: 10 }, (_, index) => {
    const from = index * 10;
    const to = index === 9 ? 100 : from + 9;
    const count = scores.filter((score) => score >= from && score <= to).length;
    return { key: String(from), label: String(from), value: count, tip: plural(count, "exam"), detail: `scored ${from}–${to}%` };
  });
  const tallest = Math.max(4, ...bins.map((bin) => bin.value));
  const step = Math.ceil(tallest / 4);
  const weakest = topicScores(chosen)
    .filter((score) => score.percent !== null)
    .sort((first, second) => (first.percent ?? 0) - (second.percent ?? 0))
    .slice(0, SHOWN);
  const attention = toMark.length + unreadStudents.length + warned.length;

  return (
    <>
      <header className="page-head">
        <div><h1>{data.organization.name}</h1><p>What’s happening now, what needs you, and where students are struggling.</p></div>
      </header>
      <div className="stats">
        <button className="stat" onClick={() => onTab("live")} type="button"><span>Sitting an exam now</span><strong className="num">{sitting}</strong><small>Updates every 10 seconds</small></button>
        <button className="stat" onClick={() => onResults({ status: "To mark" })} type="button"><span>Waiting to be marked</span><strong className="num">{toMark.length}</strong><small>Written answers</small></button>
        <button className="stat" onClick={() => onResults({})} type="button"><span>Exams finished</span><strong className="num">{completed.length}{capped && "+"}</strong><small>{capped ? `The latest ${ATTEMPT_LIMIT}` : "Set exams and practice"}</small></button>
        <button className="stat" onClick={() => onTab("students")} type="button"><span>Students</span><strong className="num">{students}</strong><small>{data.me.role === "owner" ? `of ${plural(data.organization.studentLimit, "place")}` : "In your classes"}</small></button>
      </div>

      <Setup data={data} onExam={onExam} onTab={onTab} />
      {coming.length > 0 && (
        <section className="panel overview-exams">
          <div className="panel-head"><h2>Open and coming up</h2><button className="link" onClick={() => onExam({ name: "list" })} type="button">See all exams</button></div>
          <ul className="rows rows-inset">
            {coming.map((exam) => {
              const open = stageOf(exam, now) === "Open";
              return (
                <li key={exam.id}><button className="row" onClick={() => onExam({ name: "detail", id: exam.id })} type="button">
                  <span className="row-main"><strong>{exam.title}</strong><small>{classNames(data, exam.classIds)} · {open ? `open until ${formatDate(exam.closesAt)}` : `opens ${formatDate(exam.opensAt)}`}</small></span>
                  {open && <span className="hint num">{exam.sat} started</span>}
                  <span className={`tag ${open ? "tag-strong" : "tag-building"}`}>{open ? "Open" : "Scheduled"}</span><ChevronRight aria-hidden="true" size={19} />
                </button></li>
              );
            })}
          </ul>
        </section>
      )}
      {!completed.length ? (
        <section className="panel"><Empty title="No finished exams yet">Scores, weak topics and written answers to mark appear here once students start submitting.</Empty></section>
      ) : (
        <div className="two-up two-up-wide-left">
          <div className="stack">
            <section className="panel">
              <div className="panel-head">
                <div><h2>How the class is scoring</h2><p>{scores.length ? `Average ${average}% across ${plural(scores.length, "marked exam")}` : "No marked exams yet"}</p></div>
                <select aria-label="Subject" className="input input-fit" onChange={(event) => setSubject(event.target.value)} value={subject}>
                  <option>{ALL}</option>{subjects.map((item) => <option key={item}>{item}</option>)}
                </select>
              </div>
              <ColumnChart
                caption="Number of exams in each score range"
                data={bins}
                max={step * 4}
                ticks={[0, 1, 2, 3, 4].map((tick) => tick * step)}
              />
              <p className="chart-note">Score, in bands of 10%</p>
            </section>
            <section className="panel">
              <div className="panel-head"><div><h2>Weakest topics</h2><p>{subject === ALL ? "Across all subjects" : subject}</p></div></div>
              {weakest.length ? <TopicBars scores={weakest} /> : <p className="hint">Topic scores appear once exams are marked.</p>}
            </section>
          </div>
          <div className="stack">
            <section className="panel">
              <div className="panel-head"><h2>Needs your attention</h2></div>
              {attention ? (
                <ul className="todo">
                  {toMark.slice(0, 4).map((attempt) => (
                    <li key={attempt.id}><button onClick={() => onOpen(attempt.id)} type="button">
                      <ClipboardCheck aria-hidden="true" size={21} /><span><strong>Mark {attempt.studentName}</strong><small>{titleOf(attempt)}, {formatDate(attempt.createdAt)}</small></span><ChevronRight aria-hidden="true" size={19} />
                    </button></li>
                  ))}
                  {toMark.length > 4 && <li><button className="link" onClick={() => onResults({ status: "To mark" })} type="button">{toMark.length - 4} more to mark</button></li>}
                  {unreadStudents.slice(0, 3).map(([id, name]) => (
                    <li key={id}><button onClick={() => onMessage(id)} type="button">
                      <MessagesSquare aria-hidden="true" size={21} /><span><strong>Reply to {name}</strong><small>{plural(unread.filter((message) => message.studentId === id).length, "unread message")}</small></span><ChevronRight aria-hidden="true" size={19} />
                    </button></li>
                  ))}
                  {warned.length > 0 && (
                    <li><button onClick={() => onResults({ status: "With warnings" })} type="button">
                      <ShieldAlert aria-hidden="true" size={21} /><span><strong>Check {plural(warned.length, "exam")}</strong><small>Reached the warning limit</small></span><ChevronRight aria-hidden="true" size={19} />
                    </button></li>
                  )}
                </ul>
              ) : <p className="hint">Nothing waiting. All written answers are marked and every message is read.</p>}
            </section>
            <section className="panel">
              <div className="panel-head"><h2>Latest results</h2><button className="link" onClick={() => onResults({})} type="button">See all results</button></div>
              <ul className="rows rows-inset">
                {completed.slice(0, SHOWN).map((attempt) => (
                  <li key={attempt.id}><button className="row" onClick={() => onOpen(attempt.id)} type="button">
                    <span className="row-main"><strong>{attempt.studentName}</strong><small>{titleOf(attempt)} · {attempt.subject}</small></span>
                    <ScoreTag percent={percentOf(attempt)} /><ChevronRight aria-hidden="true" size={19} />
                  </button></li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </>
  );
}

/** The steps from an empty account to a first exam. Disappears once they are done. */
function Setup({ data, onExam, onTab }: { data: DashboardData; onExam: (screen: ExamScreen) => void; onTab: (tab: StaffTab) => void }) {
  const isOwner = data.me.role === "owner";
  const { one } = teamLabel(data.organization.kind);
  const steps: { done: boolean; title: string; copy: string; action: string; onClick: () => void }[] = [
    ...(isOwner ? [{ done: data.classes.length > 0, title: "Create a class", copy: "Students belong to classes, and exams are set for classes.", action: "Create a class", onClick: () => onTab("classes") }] : []),
    ...(isOwner && data.organization.kind !== "family" ? [{ done: data.staff.length > 1, title: `Add your ${one}s`, copy: "Each one signs in separately, sets their own exams and sees only their own classes.", action: `Add a ${one}`, onClick: () => onTab("team") }] : []),
    { done: data.students.length > 0, title: data.organization.kind === "family" ? "Add your children" : "Add students", copy: "Paste their names and print a login slip for each one.", action: "Add students", onClick: () => onTab("students") },
    { done: data.exams.length > 0, title: "Set an exam", copy: "Choose or write the questions, then say who sits it and when.", action: "Set an exam", onClick: () => onExam({ name: "edit" }) },
  ];
  if (!isOwner && !data.classes.length) {
    return <section className="panel overview-exams"><h2>You’re not teaching a class yet</h2><p className="hint">Ask the owner of {data.organization.name} to add you to a class. You can already write questions in the question bank.</p></section>;
  }
  const next = steps.find((step) => !step.done);
  if (!next) return null;
  return (
    <section className="panel overview-exams">
      <div className="panel-head"><h2>Get ready for your first exam</h2><p>{steps.filter((step) => step.done).length} of {steps.length} done</p></div>
      <ol className="setup-steps">
        {steps.map((step, index) => (
          <li className={step.done ? "setup-done" : ""} key={step.title}>
            <span aria-hidden="true" className="bubble">{step.done ? <Check size={18} /> : index + 1}</span>
            <span className="row-main"><strong>{step.title}{step.done && <span className="sr-only"> (done)</span>}</strong><small>{step.copy}</small></span>
            {!step.done && <button className={`btn btn-small ${step === next ? "btn-primary" : "btn-outline"}`} onClick={step.onClick} type="button">{step.action}</button>}
          </li>
        ))}
      </ol>
    </section>
  );
}
