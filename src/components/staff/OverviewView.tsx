import { Check, ChevronRight, ClipboardCheck, MessagesSquare, ShieldAlert } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { Count, Track } from "@/components/motion";
import type { ExamScreen } from "@/components/staff/ExamsView";
import type { ResultFilters } from "@/components/staff/ResultsView";
import { ATTEMPT_LIMIT, classNames, stageOf, timeLeft, titleOf, type StaffTab } from "@/components/staff/shared";
import { Avatar, ColumnChart, Empty, ScoreTag, TopicBars } from "@/components/ui";
import { averageOf, formatClock, formatDate, percentOf, plural, topicScores } from "@/lib/exam";
import { compareClasses, formatSpan, greeting, recentChange, studentsToCheck } from "@/lib/insights";
import { teamLabel } from "@/lib/labels";
import type { DashboardData, ExamSummary, LiveAttempt } from "@/lib/types";

const ALL = "All subjects";
const SHOWN = 6;
const TO_CHECK_SHOWN = 5;
const SITTING_SHOWN = 4;

export default function OverviewView({ data, now, onClass, onExam, onMessage, onOpen, onResults, onStudent, onTab, sitting }: {
  data: DashboardData;
  now: number;
  onClass: (classId: string) => void;
  onExam: (screen: ExamScreen) => void;
  onMessage: (studentId: string) => void;
  onOpen: (attemptId: string) => void;
  onResults: (filters: Partial<ResultFilters>) => void;
  onStudent: (studentId: string) => void;
  onTab: (tab: StaffTab) => void;
  sitting: LiveAttempt[];
}) {
  const [subject, setSubject] = useState(ALL);
  const completed = data.attempts;
  const capped = completed.length >= ATTEMPT_LIMIT;
  const subjects = [...new Set(completed.map((attempt) => attempt.subject))].sort();
  const chosen = completed.filter((attempt) => subject === ALL || attempt.subject === subject);
  const scores = chosen.map(percentOf).filter((score) => score !== null);
  const change = recentChange(completed, now);
  const average = averageOf(completed);
  const toMark = completed.filter((attempt) => attempt.markingStatus === "pending");
  const warned = completed.filter((attempt) => attempt.warnings >= data.organization.settings.warningLimit);
  const unread = data.messages.filter((message) => message.sender === "student" && !message.read);
  const unreadStudents = [...new Map(unread.map((message) => [message.studentId, message.studentName]))];
  const students = data.students.filter((student) => student.status === "active").length;
  const coming = data.exams
    .filter((exam) => ["Open", "Scheduled"].includes(stageOf(exam, now)))
    .sort((first, second) => first.opensAt.localeCompare(second.opensAt));
  const concerns = studentsToCheck(data, now, !capped);
  const classScores = compareClasses(data, chosen).filter((item) => item.average !== null);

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
      <section className="hero-panel">
        <div className="hero-main">
          <h1>{greeting(now)}, {data.me.name.split(" ")[0]}</h1>
          <p>{summary({ coming, now, sitting: sitting.length, toMark: toMark.length, unread: unreadStudents.length })}</p>
          <div className="button-row">
            {sitting.length > 0
              ? <button className="btn btn-yellow" onClick={() => onTab("live")} type="button">Watch live</button>
              : toMark.length > 0 && <button className="btn btn-yellow" onClick={() => onResults({ status: "To mark" })} type="button">Start marking</button>}
            {data.classes.length > 0 && <button className={`btn ${sitting.length || toMark.length ? "btn-ghost" : "btn-yellow"}`} onClick={() => onExam({ name: "edit" })} type="button">Set an exam</button>}
          </div>
        </div>
        <NowCard coming={coming} data={data} now={now} onExam={onExam} onTab={onTab} sitting={sitting} />
      </section>
      <div className="stats">
        <button className={`stat ${toMark.length ? "stat-yellow" : ""}`} onClick={() => onResults({ status: "To mark" })} type="button"><span>Waiting to be marked</span><strong className="num"><Count value={toMark.length} /></strong><small>{toMark.length ? "Written answers" : "You’re up to date"}</small></button>
        <button className="stat" onClick={() => onResults({})} type="button"><span>Average score</span><strong className="num">{average === null ? "–" : <Count suffix="%" value={average} />}</strong><small>{change === null ? "Every marked exam" : change === 0 ? "Steady over 30 days" : <><span className={change > 0 ? "up" : "down"}>{change > 0 ? "Up" : "Down"} {plural(Math.abs(change), "point")}</span> in 30 days</>}</small></button>
        <button className="stat" onClick={() => onResults({})} type="button"><span>Exams finished</span><strong className="num"><Count suffix={capped ? "+" : ""} value={completed.length} /></strong><small>{capped ? `The latest ${ATTEMPT_LIMIT}` : "Set exams and practice"}</small></button>
        <button className="stat" onClick={() => onTab("students")} type="button"><span>Students</span><strong className="num"><Count value={students} /></strong><small>{data.me.role === "owner" ? `of ${plural(data.organization.studentLimit, "place")}` : "In your classes"}</small></button>
      </div>

      <Setup data={data} onExam={onExam} onTab={onTab} />
      <div className="two-up">
        <section className="panel">
          <div className="panel-head"><h2>Needs your attention</h2></div>
          {attention ? (
            <ul className="todo">
              {toMark.slice(0, 3).map((attempt) => (
                <li key={attempt.id}><button onClick={() => onOpen(attempt.id)} type="button">
                  <i><ClipboardCheck aria-hidden="true" size={20} /></i><span><strong>Mark {attempt.studentName}</strong><small>{titleOf(attempt)}, {formatDate(attempt.createdAt)}</small></span><ChevronRight aria-hidden="true" size={19} />
                </button></li>
              ))}
              {toMark.length > 3 && <li><button className="link" onClick={() => onResults({ status: "To mark" })} type="button">{toMark.length - 3} more to mark</button></li>}
              {unreadStudents.slice(0, 2).map(([id, name]) => (
                <li key={id}><button onClick={() => onMessage(id)} type="button">
                  <i className="todo-reply"><MessagesSquare aria-hidden="true" size={20} /></i><span><strong>Reply to {name}</strong><small>{plural(unread.filter((message) => message.studentId === id).length, "unread message")}</small></span><ChevronRight aria-hidden="true" size={19} />
                </button></li>
              ))}
              {unreadStudents.length > 2 && <li><button className="link" onClick={() => onTab("messages")} type="button">{unreadStudents.length - 2} more to reply to</button></li>}
              {warned.length > 0 && (
                <li><button onClick={() => onResults({ status: "With warnings" })} type="button">
                  <i className="todo-alert"><ShieldAlert aria-hidden="true" size={20} /></i><span><strong>Check {plural(warned.length, "exam")}</strong><small>Reached the warning limit</small></span><ChevronRight aria-hidden="true" size={19} />
                </button></li>
              )}
            </ul>
          ) : <p className="hint">Nothing waiting. All written answers are marked and every message is read.</p>}
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Students to check on</h2>{concerns.length > TO_CHECK_SHOWN && <p>{TO_CHECK_SHOWN} of {concerns.length}</p>}</div>
          {concerns.length ? (
            <ul className="todo">
              {concerns.slice(0, TO_CHECK_SHOWN).map(({ reason, student }) => (
                <li key={student.id}><button onClick={() => onStudent(student.id)} type="button">
                  <Avatar name={student.name} /><span><strong>{student.name}</strong><small>{reason}</small></span><ChevronRight aria-hidden="true" size={19} />
                </button></li>
              ))}
            </ul>
          ) : <p className="hint">{completed.length ? "Nobody stands out. Students appear here when they average under 50%, drop well below their usual score, or have no result for a closed exam." : "Students who are struggling or missing exams will show up here."}</p>}
        </section>
      </div>
      {!completed.length ? (
        <section className="panel"><Empty title="No finished exams yet">Scores, weak topics and written answers to mark appear here once students start submitting.</Empty></section>
      ) : (
        <>
          <div className="two-up two-up-wide-left two-up-even">
            <section className="panel">
              <div className="panel-head">
                <div><h2>Spread of scores</h2><p>{scores.length ? `${plural(scores.length, "marked exam")}, average ${averageOf(chosen)}%` : "No marked exams yet"}</p></div>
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
              <div className="panel-head"><div><h2>Weakest topics</h2><p>{subject}</p></div></div>
              {weakest.length ? <TopicBars scores={weakest} /> : <p className="hint">Topic scores appear once exams are marked.</p>}
            </section>
          </div>
          <div className="two-up two-up-even">
            {classScores.length > 0 && (
              <section className="panel">
                <div className="panel-head"><div><h2>Average by class</h2><p>{subject}</p></div></div>
                <ul className="compare">
                  {classScores.map(({ average: score, exams, group }) => (
                    <li key={group.id}><button onClick={() => onClass(group.id)} type="button">
                      <span className="topic-line"><span>{group.name} <span className="hint">{plural(exams, "exam")}</span></span><span className="num">{score}%</span></span>
                      <Track percent={score ?? 0} />
                    </button></li>
                  ))}
                </ul>
              </section>
            )}
            <section className="panel">
              <div className="panel-head"><h2>Latest results</h2><button className="link" onClick={() => onResults({})} type="button">See all results</button></div>
              <ul className="rows rows-inset">
                {completed.slice(0, 5).map((attempt) => (
                  <li key={attempt.id}><button className="row" onClick={() => onOpen(attempt.id)} type="button">
                    <Avatar name={attempt.studentName} />
                    <span className="row-main"><strong>{attempt.studentName}</strong><small>{titleOf(attempt)} · {attempt.subject}</small></span>
                    <ScoreTag percent={percentOf(attempt)} />
                  </button></li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </>
  );
}

/** One or two sentences on where things stand. */
function summary({ coming, now, sitting, toMark, unread }: { coming: ExamSummary[]; now: number; sitting: number; toMark: number; unread: number }): string {
  const parts = [
    sitting && `${plural(sitting, "student")} ${sitting === 1 ? "is" : "are"} sitting an exam right now.`,
    toMark && `${plural(toMark, "paper")} ${toMark === 1 ? "is" : "are"} waiting for your marks.`,
    unread && `${plural(unread, "student")} ${unread === 1 ? "is" : "are"} waiting for a reply.`,
  ].filter(Boolean);
  if (parts.length) return parts.slice(0, 2).join(" ");
  const next = coming.find((exam) => stageOf(exam, now) === "Scheduled");
  return next ? `Nothing is waiting for you. ${next.title} opens in ${formatSpan(new Date(next.opensAt).getTime() - now)}.` : "Nothing is waiting for you right now.";
}

/** Who is sitting an exam. When nobody is, the exam that is open or comes next. */
function NowCard({ coming, data, now, onExam, onTab, sitting }: { coming: ExamSummary[]; data: DashboardData; now: number; onExam: (screen: ExamScreen) => void; onTab: (tab: StaffTab) => void; sitting: LiveAttempt[] }) {
  const all = <button className="link" onClick={() => onExam({ name: "list" })} type="button">See all exams</button>;
  if (sitting.length) {
    return (
      <div className="hero-card">
        <div className="hero-card-head"><h2>Sitting now</h2><span className="tag tag-strong num">{sitting.length} live</span></div>
        <ul className="sitting">
          <AnimatePresence initial={false}>
            {sitting.slice(0, SITTING_SHOWN).map((attempt) => {
              const done = attempt.answered.filter(Boolean).length;
              return (
                <motion.li animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} initial={{ opacity: 0, x: -14 }} key={attempt.id}>
                  <strong>{attempt.studentName}</strong><span className="num">{formatClock(timeLeft(attempt, now))}</span>
                  <Track percent={(done / Math.max(1, attempt.answered.length)) * 100} />
                  <span className="hint num">{done} of {attempt.answered.length} answered</span>{attempt.warnings > 0 && <span className="tag tag-alert">{plural(attempt.warnings, "warning")}</span>}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        <button className="link" onClick={() => onTab("live")} type="button">{sitting.length > SITTING_SHOWN ? `See all ${sitting.length}` : "Open live exams"}</button>
      </div>
    );
  }
  const exam = coming[0];
  if (!exam) {
    return (
      <div className="hero-card">
        <h2>Nothing scheduled</h2>
        <p className="hint">Exams you set appear here, with a countdown to when they open and who is sitting them.</p>
        {data.exams.length > 0 && all}
      </div>
    );
  }
  const open = stageOf(exam, now) === "Open";
  return (
    <div className="hero-card">
      <div className="hero-card-head"><h2>{open ? "Open now" : "Next exam"}</h2>{coming.length > 1 && <span className="hint">{coming.length - 1} more</span>}</div>
      <div className="next-exam">
        <strong>{exam.title}</strong>
        <p>{classNames(data, exam.classIds) || "No class yet"}</p>
        <small>{open ? "Closes in" : "Opens in"}</small>
        <b className="num">{formatSpan(new Date(open ? exam.closesAt : exam.opensAt).getTime() - now)}</b>
        <p>{open ? `${exam.sat} started so far` : formatDate(exam.opensAt)}</p>
      </div>
      {coming.length > 1 ? all : <button className="link" onClick={() => onExam({ name: "detail", id: exam.id })} type="button">Open this exam</button>}
    </div>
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
