"use client";

import { useState } from "react";

import { RuleList } from "@/components/student/PracticeView";
import { Dialog, Empty, ScoreTag } from "@/components/ui";
import { formatDate, percentOf, plural } from "@/lib/exam";
import type { Attempt, StudentData, StudentExam } from "@/lib/types";

/** What a student sees first: the exams their teachers have set for them. */
export default function ExamsView({ data, onOpen, onPractise, onResume, onStart }: {
  data: StudentData;
  onOpen: (attempt: Attempt) => void;
  onPractise?: () => void;
  onResume: (attemptId: string, fullscreen: boolean) => void;
  onStart: (exam: StudentExam) => void;
}) {
  const [cover, setCover] = useState<StudentExam | null>(null);
  const { exams, organization, student, unfinished } = data;
  const now = exams.filter((exam) => exam.state === "open" || exam.state === "started");
  const upcoming = exams.filter((exam) => exam.state === "upcoming");
  const past = exams.filter((exam) => exam.state === "finished" || exam.state === "missed").reverse();
  const attemptFor = (exam: StudentExam) => data.attempts.find((attempt) => attempt.id === exam.attemptId);

  return (
    <>
      <header className="page-head"><div><h1>Hello, {student.name.split(" ")[0]}</h1><p>{organization.name}{data.classes.length > 0 && ` · ${data.classes.join(", ")}`}</p></div></header>
      <div className="stack">
        {unfinished && (
          <section className="panel exam-card exam-card-started">
            <div><h2>{unfinished.subject} practice</h2><p>You left this before submitting. The clock is still running, until {formatDate(unfinished.endsAt)}.</p></div>
            <button className="btn btn-primary btn-large" onClick={() => onResume(unfinished.id, organization.settings.fullscreenRequired)} type="button">Continue practice</button>
          </section>
        )}
        {now.map((exam) => (
          <section className={`panel exam-card ${exam.state === "started" ? "exam-card-started" : ""}`} key={exam.id}>
            <div>
              <h2>{exam.title}</h2>
              <p>{exam.subject}{exam.teacher && ` · set by ${exam.teacher}`}</p>
              <p>{exam.state === "started" ? "You’ve started this exam and the clock is still running." : `${plural(exam.questionCount, "question")} in ${plural(exam.durationMinutes, "minute")}. Open until ${formatDate(exam.closesAt)}.`}</p>
            </div>
            {exam.state === "started" && exam.attemptId
              ? <button className="btn btn-primary btn-large" onClick={() => onResume(exam.attemptId!, exam.fullscreenRequired)} type="button">Continue exam</button>
              : <button aria-label={`Sit ${exam.title}`} className="btn btn-primary btn-large" onClick={() => setCover(exam)} type="button">Sit this exam</button>}
          </section>
        ))}
        {!now.length && !unfinished && (
          <section className="panel">
            <Empty action={onPractise && <button className="btn btn-primary" onClick={onPractise} type="button">Practise on your own</button>} title="No exam to sit right now">
              {upcoming.length ? "Your next exam is listed below." : "When a teacher sets an exam for your class, it appears here."}
            </Empty>
          </section>
        )}
        {upcoming.length > 0 && (
          <section className="panel">
            <div className="panel-head"><h2>Coming up</h2></div>
            <ul className="rows rows-inset">
              {upcoming.map((exam) => (
                <li className="row row-wrap" key={exam.id}>
                  <span className="row-main"><strong>{exam.title}</strong><small>{exam.subject} · {plural(exam.questionCount, "question")} in {plural(exam.durationMinutes, "minute")}</small></span>
                  <span className="tag tag-building">Opens {formatDate(exam.opensAt)}</span>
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
                    ? <button className="row" onClick={() => onOpen(attempt)} type="button">{main}{attempt.heldUntil ? <span className="tag">Score after {formatDate(attempt.heldUntil)}</span> : <ScoreTag percent={percentOf(attempt)} />}</button>
                    : <div className="row row-wrap">{main}<span className="tag">{exam.state === "missed" ? "Not sat" : "Not submitted"}</span></div>}</li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
      {cover && (
        <Dialog onClose={() => setCover(null)} title={cover.title}>
          <div className="cover-paper cover-paper-plain">
            <p className="cover-section">{cover.subject}</p>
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
    </>
  );
}
