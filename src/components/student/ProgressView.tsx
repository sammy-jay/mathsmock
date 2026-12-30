"use client";

import { useState } from "react";

import { Count } from "@/components/motion";
import type { Preset } from "@/components/student/PracticeView";
import { ColumnChart, Empty, Ring, TopicBars } from "@/components/ui";
import { averageOf, formatDate, percentOf, plural, topicScores } from "@/lib/exam";
import { topicToWorkOn } from "@/lib/insights";
import { inScope } from "@/lib/levels";
import { topicsIn } from "@/lib/subjects";
import type { Attempt, BankItem, Level } from "@/lib/types";

const SHOWN_EXAMS = 12;

export default function ProgressView({ attempts, bank, levels, onPractise }: { attempts: Attempt[]; bank: BankItem[]; levels: Level[]; onPractise?: (topic?: Preset) => void }) {
  const subjects = [...new Set(attempts.map((attempt) => attempt.subject))];
  const [picked, setPicked] = useState(subjects[0]);
  const subject = subjects.includes(picked) ? picked : subjects[0];

  if (!subject) {
    return (
      <>
        <header className="page-head"><h1>Your progress</h1></header>
        <section className="panel">
          <Empty action={onPractise && <button className="btn btn-primary" onClick={() => onPractise()} type="button">Set up a practice exam</button>} title="No results yet">
            Finish an exam to see your scores and which topics need work.
          </Empty>
        </section>
      </>
    );
  }

  const own = attempts.filter((attempt) => attempt.subject === subject);
  const scored = own.filter((attempt) => percentOf(attempt) !== null);
  const scores = scored.map((attempt) => percentOf(attempt) ?? 0);
  const average = averageOf(own);
  const held = own.filter((attempt) => attempt.heldUntil).length;
  const waiting = own.length - scored.length - held;
  const seen = new Set(own.flatMap((attempt) => attempt.answers.map((answer) => answer.questionId))).size;
  const recent = scored.slice(0, SHOWN_EXAMS).reverse();
  const focus = topicToWorkOn(own, bank);
  // Topics of the student’s own year. Any others appear once they have been tried.
  const topics = topicsIn(levels.length ? bank.filter((question) => levels.some((level) => inScope(question, level))) : [], subject);
  const firstNumber = scored.length - recent.length + 1;

  return (
    <>
      <header className="page-head">
        <div><h1>Your progress</h1><p>How your scores are moving, and where to put your time next.</p></div>
        {subjects.length > 1 && (
          <div className="field">
            <label className="sr-only" htmlFor="progress-subject">Subject</label>
            <select className="input" id="progress-subject" onChange={(event) => setPicked(event.target.value)} value={subject}>
              {subjects.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
        )}
      </header>
      <section className="hero-panel progress-hero">
        <div className="hero-main">
          <h2>{average === null ? "Your first score is on its way" : focus ? `${focus.topic} is where you can gain most` : "You’re strong in everything you’ve tried"}</h2>
          <p>{average === null
            ? "It appears here once your teacher has marked your exam or it has closed."
            : focus ? `You’ve scored ${focus.percent}% on it so far, against ${average}% across ${subject}.` : `You average ${average}% across ${subject}. Keep it up, or try a new topic.`}</p>
          {onPractise && <div className="button-row"><button className="btn btn-yellow" onClick={() => onPractise(focus ?? undefined)} type="button">{focus ? `Practise ${focus.topic}` : "Set up a practice exam"}</button></div>}
        </div>
        {average !== null && <div className="hero-card progress-ring"><Ring percent={average} size={150} /><p>Average in {subject}</p></div>}
      </section>
      <div className="stats">
        <div className="stat"><span>Exams finished</span><strong className="num"><Count value={own.length} /></strong>{waiting + held > 0 && <small>{[waiting && `${waiting} waiting for marks`, held && `${held} not released yet`].filter(Boolean).join(", ")}</small>}</div>
        <div className="stat"><span>Best score</span><strong className="num">{scores.length ? <Count suffix="%" value={Math.max(...scores)} /> : "–"}</strong></div>
        <div className="stat"><span>Questions seen</span><strong className="num"><Count value={seen} /></strong></div>
      </div>
      <div className="stack">
        <section className="panel">
          <div className="panel-head"><h2>Score by exam</h2>{scored.length > SHOWN_EXAMS && <p>Last {SHOWN_EXAMS}</p>}</div>
          {recent.length ? (
            <ColumnChart
              caption={`Scores for your last ${plural(recent.length, "exam")} in ${subject}`}
              data={recent.map((attempt, index) => ({
                key: attempt.id,
                label: String(firstNumber + index),
                value: percentOf(attempt) ?? 0,
                tip: `${percentOf(attempt)}%`,
                detail: formatDate(attempt.createdAt),
              }))}
              height={260}
              markZero
              max={100}
              suffix="%"
              ticks={[0, 25, 50, 75, 100]}
            />
          ) : <Empty title="No scores yet">Scores appear here once your teacher has marked your written answers and the exam has closed.</Empty>}
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Topics</h2></div>
          <TopicBars columns scores={topicScores(own, topics)} />
        </section>
      </div>
    </>
  );
}
