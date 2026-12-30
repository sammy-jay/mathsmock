"use client";

import { ArrowLeft, ArrowRight, Clock3, Flag } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import QuestionPicture from "@/components/QuestionPicture";
import { Brand, Dialog } from "@/components/ui";
import { formatClock, isAnswered, LETTERS, plural } from "@/lib/exam";
import { typeOf } from "@/lib/subjects";
import type { AttemptAnswer, Sitting } from "@/lib/types";

export type FinishReason = "student" | "time" | "warnings";
export type Submission = {
  answers: AttemptAnswer[];
  warnings: number;
  reason: FinishReason;
};

// Leaving a full-screen tab fires both a full-screen and a visibility event.
// Anything inside this window is one incident, so it costs one warning.
const SAME_INCIDENT_MS = 2000;
const SAVE_DELAY_MS = 600;
/** A passage to read is set smaller than a one-line question. */
const LONG_PROMPT = 320;

export default function ExamRoom({
  notice,
  onFinish,
  sitting,
}: {
  notice: string;
  onFinish: (submission: Submission) => void;
  sitting: Sitting;
}) {
  const { attemptId, orders, questions, rules } = sitting;
  const [answers, setAnswers] = useState<AttemptAnswer[]>(sitting.answers);
  const [index, setIndex] = useState(Math.min(sitting.currentQuestion, questions.length) - 1);
  const [secondsLeft, setSecondsLeft] = useState(sitting.secondsLeft);
  const [warnings, setWarnings] = useState(sitting.warnings);
  const [interruption, setInterruption] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [saved, setSaved] = useState<"saving" | "saved" | "failed">("saved");
  const finished = useRef(false);
  const warningCount = useRef(sitting.warnings);
  const lastWarningAt = useRef(0);
  const finishRef = useRef<(reason: FinishReason) => void>(() => undefined);

  const question = questions[index];
  const answer = answers[index];
  const order = orders[question.id];
  const isTheory = typeOf(question) === "theory";
  const answeredCount = answers.filter(isAnswered).length;
  const dialogOpen = confirming || Boolean(interruption);

  const updateAnswer = useCallback((position: number, change: Partial<AttemptAnswer>) => {
    setAnswers((current) => current.map((item, itemIndex) => (itemIndex === position ? { ...item, ...change } : item)));
  }, []);

  const finish = useCallback((reason: FinishReason) => {
    if (finished.current) return;
    finished.current = true;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    onFinish({ answers, warnings: warningCount.current, reason });
  }, [answers, onFinish]);
  useEffect(() => {
    finishRef.current = finish;
  }, [finish]);

  // Measure time passed rather than counting ticks, which background tabs slow
  // down. Two clocks, because one can be changed and the other can sleep.
  useEffect(() => {
    const started = { date: Date.now(), monotonic: performance.now() };
    const timer = window.setInterval(() => {
      const passed = Math.max(Date.now() - started.date, performance.now() - started.monotonic);
      const left = Math.max(0, Math.ceil(sitting.secondsLeft - passed / 1000));
      setSecondsLeft(left);
      if (left === 0) finishRef.current("time");
    }, 500);
    return () => window.clearInterval(timer);
  }, [sitting.secondsLeft]);

  useEffect(() => {
    const recordWarning = (reason: string) => {
      const now = Date.now();
      if (finished.current || now - lastWarningAt.current < SAME_INCIDENT_MS) return;
      lastWarningAt.current = now;
      warningCount.current += 1;
      setWarnings(warningCount.current);
      setConfirming(false);
      setInterruption(reason);
      if (rules.autoSubmitOnWarnings && warningCount.current >= rules.warningLimit) {
        finishRef.current("warnings");
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") recordWarning("You switched away from the exam.");
    };
    const onFullscreenChange = () => {
      if (rules.fullscreenRequired && !document.fullscreenElement) recordWarning("You left full screen.");
    };
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!finished.current) event.preventDefault();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [rules]);

  useEffect(() => {
    if (dialogOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // With a picture open on top, a stray key must not answer the question underneath.
      if (event.target instanceof HTMLTextAreaElement || document.querySelector("dialog[open]")) return;
      const key = event.key.toLowerCase();
      if (event.ctrlKey || event.metaKey) {
        if (["c", "v", "x"].includes(key)) event.preventDefault();
        return;
      }
      if (event.altKey) return;
      if (key === "arrowright") setIndex((current) => Math.min(current + 1, questions.length - 1));
      if (key === "arrowleft") setIndex((current) => Math.max(current - 1, 0));
      const position = LETTERS.findIndex((letter) => letter.toLowerCase() === key);
      if (position !== -1 && !isTheory && position < order.length) {
        updateAnswer(index, { selectedIndex: order[position] });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [dialogOpen, index, isTheory, order, questions.length, updateAnswer]);

  // Every picture is fetched at the start, so that a connection lost later can't hide one.
  useEffect(() => {
    for (const { image } of questions) if (image) new Image().src = image.src;
  }, [questions]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (finished.current) return;
      setSaved("saving");
      void fetch(`/api/student/attempts/${encodeURIComponent(attemptId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, currentQuestion: index + 1, warnings }),
      })
        .then((response) => setSaved(response.ok ? "saved" : "failed"))
        .catch(() => setSaved("failed"));
    }, SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [answers, attemptId, index, warnings]);

  const resume = () => {
    setInterruption("");
    if (rules.fullscreenRequired && !document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => undefined);
    }
  };
  const goTo = (position: number) => {
    setConfirming(false);
    setIndex(position);
  };
  const blocked = (event: React.SyntheticEvent) => event.preventDefault();
  const numbersWhere = (test: (item: AttemptAnswer) => boolean) =>
    answers.flatMap((item, position) => (test(item) ? [position] : []));
  const unanswered = numbersWhere((item) => !isAnswered(item));
  const flagged = numbersWhere((item) => item.flagged);

  return (
    <main className="exam" onContextMenu={blocked} onCopy={blocked} onCut={blocked} onPaste={blocked}>
      <header className="exam-bar">
        <div className="exam-bar-title"><Brand href="#" /><span>{sitting.title}</span></div>
        <div className={`exam-clock num ${secondsLeft <= 60 ? "exam-clock-low" : ""}`}>
          <Clock3 aria-hidden="true" size={22} />
          <span className="sr-only">Time left </span>{formatClock(secondsLeft)}
        </div>
        <button className="btn btn-outline" onClick={() => setConfirming(true)} type="button">Submit exam</button>
      </header>
      <div aria-hidden="true" className="exam-progress"><span style={{ width: `${(answeredCount / questions.length) * 100}%` }} /></div>
      <p aria-live="assertive" className="sr-only">{secondsLeft === 60 ? "One minute left" : ""}</p>

      <div className="exam-body">
        <section aria-label="Question" className="paper">
          <div className="paper-head">
            <h1>Question {index + 1} <span>of {questions.length}</span></h1>
            <button
              aria-pressed={answer.flagged}
              className={`btn btn-small btn-outline ${answer.flagged ? "flag-on" : ""}`}
              onClick={() => updateAnswer(index, { flagged: !answer.flagged })}
              type="button"
            >
              <Flag aria-hidden="true" fill={answer.flagged ? "currentColor" : "none"} size={17} />
              {answer.flagged ? "Flagged" : "Flag to check later"}
            </button>
          </div>
          <p className="paper-topic">{question.topic}{isTheory && ` · ${plural(question.marks ?? 1, "mark")}`}</p>
          <p className={`exam-text paper-prompt ${question.prompt.length > LONG_PROMPT ? "paper-prompt-long" : ""}`}>{question.prompt}</p>
          <QuestionPicture image={question.image} key={`picture-${question.id}`} />
          {isTheory ? (
            <div className="field" key={question.id}>
              <label htmlFor="theory-answer">Your answer, with working</label>
              <textarea
                autoComplete="off"
                className="input exam-text"
                id="theory-answer"
                maxLength={5000}
                onChange={(event) => updateAnswer(index, { response: event.target.value })}
                rows={10}
                value={answer.response ?? ""}
              />
              <small>Your teacher marks this answer.</small>
            </div>
          ) : (
            <div className="options">
              {order.map((original, position) => {
                const selected = answer.selectedIndex === original;
                return (
                  <button
                    aria-pressed={selected}
                    className={`option ${selected ? "option-selected" : ""}`}
                    key={original}
                    onClick={() => updateAnswer(index, { selectedIndex: original })}
                    type="button"
                  >
                    <span className={`bubble ${selected ? "bubble-shaded" : ""}`}>{LETTERS[position]}</span>
                    <span className="exam-text">{question.options?.[original]}</span>
                  </button>
                );
              })}
            </div>
          )}
          <div className="paper-actions">
            <button className="btn btn-outline" disabled={index === 0} onClick={() => setIndex(index - 1)} type="button">
              <ArrowLeft aria-hidden="true" size={19} /> Previous
            </button>
            {index < questions.length - 1 ? (
              <button className="btn btn-primary" onClick={() => setIndex(index + 1)} type="button">
                Next <ArrowRight aria-hidden="true" size={19} />
              </button>
            ) : (
              <button className="btn btn-primary" onClick={() => setConfirming(true)} type="button">Submit exam</button>
            )}
          </div>
          {!isTheory && <p className="paper-keys">Keyboard: A to D to answer, left and right arrows to move.</p>}
        </section>

        <aside aria-label="Answer sheet" className="sheet">
          <div className="sheet-head">
            <h2>Answer sheet</h2>
            <span className="num">{answeredCount} of {questions.length} answered</span>
          </div>
          <ol className={`sheet-rows ${questions.length > 20 ? "sheet-rows-long" : ""}`}>
            {questions.map((item, position) => {
              const itemAnswer = answers[position];
              const chosen = itemAnswer.selectedIndex === null ? -1 : orders[item.id].indexOf(itemAnswer.selectedIndex);
              const state = isAnswered(itemAnswer)
                ? chosen === -1 ? "answered" : `answered ${LETTERS[chosen]}`
                : "not answered";
              return (
                <li key={item.id}>
                  <button
                    aria-current={position === index ? "step" : undefined}
                    aria-label={`Question ${position + 1}, ${state}${itemAnswer.flagged ? ", flagged" : ""}`}
                    className="sheet-row"
                    onClick={() => goTo(position)}
                    type="button"
                  >
                    <span className="sheet-number num">{position + 1}</span>
                    {typeOf(item) === "theory"
                      ? <span className={`sheet-written ${isAnswered(itemAnswer) ? "sheet-written-done" : ""}`} />
                      : orders[item.id].map((original, letter) => (
                        <span className={`bubble ${letter === chosen ? "bubble-shaded" : ""}`} key={original}>{LETTERS[letter]}</span>
                      ))}
                    <Flag aria-hidden="true" className={itemAnswer.flagged ? "" : "invisible"} fill="currentColor" size={15} />
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="sheet-foot">
            <span>{rules.autoSubmitOnWarnings ? `${warnings} of ${rules.warningLimit} warnings` : plural(warnings, "warning")}</span>
            <span>{notice || (saved === "failed" ? "Connection lost. Keep going: your answers are kept here and sent when it’s back." : saved === "saving" ? "Saving…" : "Answers saved")}</span>
          </div>
        </aside>
      </div>

      {interruption && (
        <Dialog
          description={rules.autoSubmitOnWarnings
            ? `This is warning ${warnings} of ${rules.warningLimit}. At ${rules.warningLimit}, your exam is submitted as it stands.`
            : `This is warning ${warnings}. Your teacher can see it.`}
          dismissible={false}
          onClose={resume}
          title={interruption}
        >
          <p>The clock is still running.</p>
          <div className="dialog-actions"><button autoFocus className="btn btn-primary" onClick={resume} type="button">Return to the exam</button></div>
        </Dialog>
      )}
      {confirming && (
        <Dialog
          description={unanswered.length
            ? `You have ${plural(unanswered.length, "question")} without an answer and ${formatClock(secondsLeft)} left.`
            : `Every question has an answer. You have ${formatClock(secondsLeft)} left.`}
          onClose={() => setConfirming(false)}
          title="Submit your exam?"
        >
          {unanswered.length > 0 && <JumpList label="Not answered" onJump={goTo} positions={unanswered} />}
          {flagged.length > 0 && <JumpList label="Flagged to check" onJump={goTo} positions={flagged} />}
          <p className="hint">You can’t change your answers after submitting.</p>
          <div className="dialog-actions">
            <button className="btn btn-outline" onClick={() => setConfirming(false)} type="button">Keep working</button>
            <button className="btn btn-primary" onClick={() => finish("student")} type="button">Submit exam</button>
          </div>
        </Dialog>
      )}
    </main>
  );
}

function JumpList({ label, onJump, positions }: { label: string; onJump: (position: number) => void; positions: number[] }) {
  return (
    <div className="jump-list">
      <h3>{label}</h3>
      <div>{positions.map((position) => (
        <button aria-label={`Go to question ${position + 1}`} className="num" key={position} onClick={() => onJump(position)} type="button">{position + 1}</button>
      ))}</div>
    </div>
  );
}
