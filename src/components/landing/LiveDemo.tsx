"use client";

import { ArrowRight, RotateCcw, ShieldAlert } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

import { SPRING } from "@/components/motion";
import { Avatar, Ring } from "@/components/ui";
import { formatClock, LETTERS } from "@/lib/exam";
import type { Question } from "@/lib/types";

const SECONDS = 180;
const WARNINGS = 3;
const LOG_SHOWN = 5;

type Entry = { at: number; text: string; warning?: number };
type Sitting = { startedAt: number; answers: (number | null)[]; at: number; log: Entry[]; finishedAt: number | null };

const secondsIn = (sitting: Sitting) => Math.max(0, Math.round((Date.now() - sitting.startedAt) / 1000));

const begin = (count: number, at: number): Sitting =>
  ({ startedAt: Date.now(), answers: Array(count).fill(null), at, finishedAt: null, log: [{ at: 0, text: "Started the exam" }] });

function finish(sitting: Sitting, text: string, at = secondsIn(sitting)): Sitting {
  return { ...sitting, finishedAt: at, log: [...sitting.log, { at, text }] };
}

/** A short paper to sit, next to what the teacher would see while you sit it. */
export default function LiveDemo({ questions }: { questions: Question[] }) {
  const [sitting, setSitting] = useState<Sitting | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [preview, setPreview] = useState(0);
  /** Which way the last question went, so the next one comes from that side. */
  const [turn, setTurn] = useState(0);
  const running = sitting !== null && sitting.finishedAt === null;
  const current = sitting?.at ?? preview;
  const question = questions[current];
  const answers = sitting?.answers ?? questions.map(() => null);
  const done = answers.filter((answer) => answer !== null).length;
  const left = SECONDS - Math.min(SECONDS, sitting?.finishedAt ?? (sitting ? elapsed : 0));
  const warnings = sitting?.log.filter((entry) => entry.warning).length ?? 0;
  const right = questions.filter((item, index) => answers[index] === item.correctIndex).length;
  const percent = Math.round((right / questions.length) * 100);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setElapsed(Math.round((Date.now() - sitting.startedAt) / 1000));
      setSitting((now) => now && now.finishedAt === null && secondsIn(now) >= SECONDS ? finish(now, "Time ran out. Paper handed in.", SECONDS) : now);
    }, 500);
    return () => window.clearInterval(timer);
  }, [running, sitting?.startedAt]);

  const onVisibility = useCallback(() => {
    setSitting((now) => {
      if (!now || now.finishedAt !== null) return now;
      const at = secondsIn(now);
      if (!document.hidden) return { ...now, log: [...now.log, { at, text: "Came back to the exam" }] };
      const warning = now.log.filter((entry) => entry.warning).length + 1;
      const next = { ...now, log: [...now.log, { at, text: "Left the exam", warning }] };
      return warning >= WARNINGS ? finish(next, "Limit reached. Paper handed in.") : next;
    });
  }, []);
  useEffect(() => {
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [onVisibility]);

  const answer = (option: number) => {
    const base = sitting ?? begin(questions.length, current);
    if (base.finishedAt !== null || base.answers[current] === option) return;
    const text = `${base.answers[current] === null ? "Answered" : "Changed"} question ${current + 1}`;
    setSitting({ ...base, answers: base.answers.map((item, index) => index === current ? option : item), log: [...base.log, { at: secondsIn(base), text }] });
  };
  const goTo = (index: number) => {
    setTurn(index > current ? 1 : -1);
    if (sitting) setSitting({ ...sitting, at: index });
    else setPreview(index);
  };
  const restart = () => { setSitting(null); setElapsed(0); setPreview(0); setTurn(-1); };

  return (
    <div className="demo">
      <section aria-label="Try a short exam" className="demo-student">
        <header className="demo-bar"><strong>Mathematics</strong><span className="demo-clock num">{formatClock(left)}</span><span>{done} of {questions.length} answered</span></header>
        {sitting && sitting.finishedAt !== null ? (
          <motion.div animate={{ opacity: 1, y: 0 }} className="demo-done" initial={{ opacity: 0, y: 20 }}>
            <div className="demo-score"><Ring percent={percent} size={118} /><div><h2>{right} out of {questions.length}</h2><p>{right === questions.length ? "Full marks. The real papers are longer." : "Marked the moment you finished, with the working for every question."}</p></div></div>
            <ol>
              {questions.map((item, index) => (
                <li key={item.id}>
                  <span className={`tag ${answers[index] === item.correctIndex ? "tag-strong" : "tag-weak"}`}>{answers[index] === item.correctIndex ? "Right" : answers[index] === null ? "Left out" : "Missed"}</span>
                  <p><strong>{item.topic}</strong> <span className="exam-text">{item.working}</span></p>
                </li>
              ))}
            </ol>
            <button className="btn btn-outline" onClick={restart} type="button"><RotateCcw aria-hidden="true" size={18} /> Sit it again</button>
          </motion.div>
        ) : (
          <div className="demo-paper">
            <motion.div animate={{ opacity: 1, x: 0 }} initial={turn ? { opacity: 0, x: turn * 36 } : false} key={question.id}>
              <p className="demo-prompt exam-text"><b className="num">{current + 1}</b>{question.prompt}</p>
              <div className="demo-options">
                {question.options?.map((option, index) => (
                  <button aria-pressed={answers[current] === index} className={`option ${answers[current] === index ? "option-selected" : ""}`} key={option} onClick={() => answer(index)} type="button">
                    <span className={`bubble ${answers[current] === index ? "bubble-shaded" : ""}`}>{LETTERS[index]}</span><span className="exam-text">{option}</span>
                  </button>
                ))}
              </div>
            </motion.div>
            <div className="demo-actions">
              <p>{sitting ? "Now switch to another browser tab and come back." : "Pick an answer to start the clock."}</p>
              {current > 0 && <button className="btn btn-outline" onClick={() => goTo(current - 1)} type="button">Previous</button>}
              {current < questions.length - 1
                ? <button className="btn btn-primary" onClick={() => goTo(current + 1)} type="button">Next <ArrowRight aria-hidden="true" size={18} /></button>
                : <button className="btn btn-primary" disabled={!sitting} onClick={() => sitting && setSitting(finish(sitting, "Submitted the exam"))} type="button">Submit</button>}
            </div>
          </div>
        )}
      </section>
      <section aria-label="What the teacher sees" className="demo-teacher">
        <h2>What your teacher sees</h2>
        <div className="demo-live">
          <div className="demo-head">
            <span className="person"><Avatar name="You" /><span><strong>You</strong><small>{!sitting ? "Hasn’t started" : sitting.finishedAt !== null ? "Finished" : `On question ${current + 1}`}</small></span></span>
            <strong className="num">{sitting && sitting.finishedAt !== null ? `${percent}%` : formatClock(left)}</strong>
          </div>
          <div className="live-strip">{answers.map((item, index) => <span className={`num ${item !== null ? "done" : ""} ${running && index === current ? "here" : ""}`} key={questions[index].id}>{index + 1}</span>)}</div>
          <motion.p animate={{ scale: 1 }} className={`demo-warnings ${warnings ? "demo-warned" : ""}`} initial={warnings ? { scale: 1.12 } : false} key={warnings} transition={SPRING}><ShieldAlert aria-hidden="true" size={18} /> {warnings ? `Warning ${warnings} of ${WARNINGS}` : "No warnings"}</motion.p>
        </div>
        <ol aria-live="polite" className="demo-log">
          <AnimatePresence initial={false} mode="popLayout">
            {(sitting?.log ?? []).map((entry, index) => ({ ...entry, id: `${sitting?.startedAt}-${index}` })).slice(-LOG_SHOWN).map((entry) => (
              <motion.li animate={{ opacity: 1, x: 0 }} className={entry.warning ? "demo-log-warning" : ""} exit={{ opacity: 0 }} initial={{ opacity: 0, x: -18 }} key={entry.id} layout="position" transition={SPRING}><span className="num">{formatClock(entry.at)}</span>{entry.text}</motion.li>
            ))}
          </AnimatePresence>
          {!sitting && <li><span className="num">0:00</span>Waiting for you to start</li>}
        </ol>
      </section>
    </div>
  );
}
