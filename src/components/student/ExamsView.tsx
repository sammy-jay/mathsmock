"use client";

import { ChevronRight, MessagesSquare } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

import { RuleList, type Preset } from "@/components/student/PracticeView";
import { Dialog, Ring, ScoreTag } from "@/components/ui";
import { averageOf, formatDate, percentOf, plural } from "@/lib/exam";
import { useNow } from "@/lib/hooks/use-now";
import { formatSpan, lastWeek, topicToWorkOn } from "@/lib/insights";
import type { Attempt, BankItem, StudentData, StudentExam } from "@/lib/types";

const until = (value: string, now: number) => formatSpan(new Date(value).getTime() - now);

/** What a student sees first: the exam to sit now or next, and what to work on until then. */
export default function ExamsView({ bank, data, onInbox, onOpen, onPractise, onResume, onStart }: {
  bank: BankItem[];
  data: StudentData;
  onInbox: () => void;
  onOpen: (attempt: Attempt) => void;
  onPractise?: (topic?: Preset) => void;
  onResume: (attemptId: string, fullscreen: boolean) => void;
  onStart: (exam: StudentExam) => void;
}) {
  const [cover, setCover] = useState<StudentExam | null>(null);
  const now = useNow(15_000);
  const { exams, organization, student, unfinished } = data;
  // An exam already started comes first, because its clock is running.
  const ready = exams
    .filter((exam) => exam.state === "open" || exam.state === "started")
    .sort((first, second) => Number(second.state === "started") - Number(first.state === "started") || first.closesAt.localeCompare(second.closesAt));
  const upcoming = exams.filter((exam) => exam.state === "upcoming");
  const past = exams.filter((exam) => exam.state === "finished" || exam.state === "missed").reverse();
  const attemptFor = (exam: StudentExam) => data.attempts.find((attempt) => attempt.id === exam.attemptId);
  const [first, ...others] = ready;
  const next = upcoming[0];
  const unread = data.messages.filter((message) => message.sender === "teacher" && !message.read).length;
  const focus = topicToWorkOn(data.attempts, bank);
  const average = averageOf(data.attempts);
  const week = lastWeek(data.attempts, now);
  const thisWeek = week.reduce((sum, day) => sum + day.count, 0);

  const action = (exam: StudentExam, style: string) => exam.state === "started" && exam.attemptId
    ? <button className={`btn btn-large ${style}`} onClick={() => onResume(exam.attemptId!, exam.fullscreenRequired)} type="button">Continue exam</button>
    : <button aria-label={`Sit ${exam.title}`} className={`btn btn-large ${style}`} onClick={() => setCover(exam)} type="button">Sit this exam</button>;

  return (
    <>
      <header className="page-head"><div><h1>Hello, {student.name.split(" ")[0]}</h1><p>{organization.name}{data.classes.length > 0 && ` · ${data.classes.join(", ")}`}</p></div></header>
      {unfinished && (
        <section className="panel exam-card exam-card-started">
          <div><h2>{unfinished.subject} practice</h2><p>You left this before submitting. The clock is still running, with {until(unfinished.endsAt, now)} left.</p></div>
          <button className="btn btn-primary btn-large" onClick={() => onResume(unfinished.id, organization.settings.fullscreenRequired)} type="button">Continue practice</button>
        </section>
      )}
      <div className="home">
        <div className="stack">
          <section className="home-exam">
            {first ? (
              <>
                <div>
                  <p className="home-kind">{first.subject}{first.teacher && `, set by ${first.teacher}`}</p>
                  <h2>{first.title}</h2>
                  {first.state === "started" && <p>You’ve started this exam and the clock is still running.</p>}
                </div>
                <dl>
                  <div><dt>Questions</dt><dd className="num">{first.questionCount}</dd></div>
                  <div><dt>Minutes</dt><dd className="num">{first.durationMinutes}</dd></div>
                  <div><dt>{first.endsAt ? "Time left" : "Closes in"}</dt><dd className="num">{until(first.endsAt ?? first.closesAt, now)}</dd></div>
                </dl>
                {action(first, "btn-yellow")}
              </>
            ) : next ? (
              <>
                <div><p className="home-kind">Your next exam, {next.subject}</p><h2>{next.title}</h2></div>
                <dl>
                  <div><dt>Opens in</dt><dd className="num">{until(next.opensAt, now)}</dd></div>
                  <div><dt>Questions</dt><dd className="num">{next.questionCount}</dd></div>
                  <div><dt>Minutes</dt><dd className="num">{next.durationMinutes}</dd></div>
                </dl>
                {onPractise && <button className="btn btn-large btn-yellow" onClick={() => onPractise()} type="button">Practise until then</button>}
              </>
            ) : (
              <>
                <div><h2>No exam to sit right now</h2><p>When a teacher sets an exam for your class, it appears here.</p></div>
                {onPractise && <button className="btn btn-large btn-yellow" onClick={() => onPractise()} type="button">Practise on your own</button>}
              </>
            )}
          </section>
          {others.map((exam) => (
            <section className={`panel exam-card ${exam.state === "started" ? "exam-card-started" : ""}`} key={exam.id}>
              <div>
                <h2>{exam.title}</h2>
                <p>{exam.subject}{exam.teacher && ` · set by ${exam.teacher}`}</p>
                <p>{exam.state === "started" ? "You’ve started this exam and the clock is still running." : `${plural(exam.questionCount, "question")} in ${plural(exam.durationMinutes, "minute")}. Closes in ${until(exam.closesAt, now)}.`}</p>
              </div>
              {action(exam, "btn-primary")}
            </section>
          ))}
          {upcoming.length > (first ? 0 : 1) && (
            <section className="panel">
              <div className="panel-head"><h2>Coming up</h2></div>
              <ul className="rows rows-inset">
                {upcoming.slice(first ? 0 : 1).map((exam) => (
                  <li className="row row-wrap" key={exam.id}>
                    <span className="row-main"><strong>{exam.title}</strong><small>{exam.subject} · {plural(exam.questionCount, "question")} in {plural(exam.durationMinutes, "minute")}</small></span>
                    <span className="tag tag-blue">Opens {formatDate(exam.opensAt)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {past.length > 0 && (
            <section className="panel">
              <div className="panel-head"><h2>Finished</h2></div>
              <ul className="rows rows-inset">
                {past.map((exam) => {
                  const attempt = attemptFor(exam);
                  const main = <span className="row-main"><strong>{exam.title}</strong><small>{exam.subject}{exam.state === "missed" ? ` · closed ${formatDate(exam.closesAt)}` : !attempt && " · time ran out before you submitted, so your teacher needs to collect your saved answers"}</small></span>;
                  return (
                    <li key={exam.id}>{attempt
                      ? <button className="row" onClick={() => onOpen(attempt)} type="button">{main}{attempt.heldUntil ? <span className="tag">Score after {formatDate(attempt.heldUntil)}</span> : <ScoreTag percent={percentOf(attempt)} />}<ChevronRight aria-hidden="true" size={19} /></button>
                      : <div className="row row-wrap">{main}<span className="tag">{exam.state === "missed" ? "Not sat" : "Not submitted"}</span></div>}</li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
        <div className="stack">
          {unread > 0 && (
            <button className="panel home-message" onClick={onInbox} type="button">
              <MessagesSquare aria-hidden="true" size={22} /><span><strong>{plural(unread, "new message")}</strong><small>From your teacher</small></span><ChevronRight aria-hidden="true" size={19} />
            </button>
          )}
          {onPractise && focus && (
            <section className="panel home-focus">
              <p>Work on this next</p>
              <h2>{focus.topic}</h2>
              <p>{focus.subject}. You’ve scored {focus.percent}% on it so far.</p>
              <button className="btn btn-primary" onClick={() => onPractise(focus)} type="button">Practise this topic</button>
            </section>
          )}
          <section className="panel">
            <div className="panel-head"><h2>Your week</h2><p>{thisWeek ? `${plural(thisWeek, "exam")} finished` : "Nothing yet"}</p></div>
            <ol className="week">
              {week.map((day) => (
                <li className={day.today ? "week-today" : ""} key={day.name}>
                  <span aria-hidden="true" className={`bubble ${day.count ? "bubble-shaded" : ""}`}>{day.count > 1 ? day.count : ""}</span>
                  <small aria-hidden="true">{day.label}</small>
                  <span className="sr-only">{day.name}: {day.count ? plural(day.count, "exam") : "none"}</span>
                </li>
              ))}
            </ol>
            {average !== null && <div className="home-average"><Ring percent={average} size={84} /><p><strong>Average score</strong><small>Across every marked exam</small></p></div>}
          </section>
        </div>
      </div>
      <AnimatePresence>
        {cover && (
          <Dialog description={cover.subject} onClose={() => setCover(null)} title={cover.title}>
            <div className="cover-paper cover-paper-plain">
              <dl>
                <div><dt>Candidate</dt><dd>{student.name}</dd></div>
                <div><dt>Questions</dt><dd className="num">{cover.questionCount}</dd></div>
                <div><dt>Time allowed</dt><dd>{plural(cover.durationMinutes, "minute")}</dd></div>
                <div><dt>Closes</dt><dd>{formatDate(cover.closesAt)}</dd></div>
                <div><dt>Your score</dt><dd>{cover.release === "closed" ? "After the exam closes" : "When you submit"}</dd></div>
              </dl>
              <h3>Instructions</h3>
              {cover.instructions && <p className="cover-instructions">{cover.instructions}</p>}
              <ul>
                <li>You can sit this exam once.</li>
                <RuleList rules={cover} />
                <li>If the exam closes while you’re working, it ends then, even with time left.</li>
              </ul>
            </div>
            <div className="dialog-actions">
              <button className="btn btn-outline" onClick={() => setCover(null)} type="button">Not yet</button>
              <button className="btn btn-primary" onClick={() => { setCover(null); onStart(cover); }} type="button">Start exam</button>
            </div>
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
}
