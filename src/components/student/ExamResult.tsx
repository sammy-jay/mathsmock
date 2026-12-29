"use client";

import { Check, Clock3, Flag, X } from "lucide-react";
import { useState } from "react";

import type { FinishReason } from "@/components/student/ExamRoom";
import { Brand, TopicBars } from "@/components/ui";
import { formatClock, formatDate, marksFor, percentOf, plural, questionFor, topicScores } from "@/lib/exam";
import { typeOf } from "@/lib/subjects";
import type { Attempt } from "@/lib/types";

const FILTERS = ["All", "To review", "Flagged"] as const;

export default function ExamResult({
  attempt,
  onClose,
  onPractise,
  reason,
}: {
  attempt: Attempt;
  onClose: () => void;
  /** Left out when practice is switched off. */
  onPractise?: () => void;
  reason?: FinishReason;
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const percent = percentOf(attempt);
  const items = attempt.answers.flatMap((answer, index) => {
    const question = questionFor(attempt, answer.questionId);
    if (!question) return [];
    const marks = marksFor(answer, question);
    return [{ answer, number: index + 1, question, marks, missed: marks !== null && marks.earned < marks.total }];
  });
  const shown = items.filter((item) =>
    filter === "All" || (filter === "Flagged" ? item.answer.flagged : item.missed),
  );
  const counts = {
    All: items.length,
    "To review": items.filter((item) => item.missed).length,
    Flagged: items.filter((item) => item.answer.flagged).length,
  };

  return (
    <main className="result">
      <header className="result-bar">
        <Brand href="/student" />
        <button className="btn btn-outline" onClick={onClose} type="button">Back to my exams</button>
      </header>
      {reason === "time" && <div className="notice"><span>Time ran out, so your exam was submitted with the answers you had given.</span></div>}
      {reason === "warnings" && <div className="notice"><span>You reached the warning limit, so your exam was submitted with the answers you had given.</span></div>}

      <section className="result-summary">
        <div className="result-score">
          <p>{attempt.title ? `${attempt.title}, ${attempt.subject}` : attempt.subject}</p>
          {attempt.heldUntil ? (
            <>
              <h1>Exam submitted</h1>
              <p>Your answers are in. Your score and the questions appear here after the exam closes on {formatDate(attempt.heldUntil)}.</p>
            </>
          ) : percent === null ? (
            <>
              <h1>Waiting for marks</h1>
              <p>Your teacher marks written answers. Your score and feedback will appear in your history.</p>
            </>
          ) : (
            <>
              <h1 className="num">{percent}<span>%</span></h1>
              <p>{attempt.score} of {plural(attempt.total, "mark")}</p>
            </>
          )}
          <dl>
            <div><dt>Time taken</dt><dd className="num">{formatClock(attempt.durationSeconds)}</dd></div>
            <div><dt>Warnings</dt><dd className="num">{attempt.warnings}</dd></div>
            <div><dt>Sat on</dt><dd>{formatDate(attempt.createdAt)}</dd></div>
            {attempt.collected && <div><dt>Submitted by</dt><dd>Your teacher, from saved answers</dd></div>}
          </dl>
          {onPractise && !attempt.examId && <button className="btn btn-primary" onClick={onPractise} type="button">Set up another practice exam</button>}
        </div>
        {percent !== null && (
          <div className="result-topics">
            <h2>By topic</h2>
            <TopicBars scores={topicScores([attempt]).sort((a, b) => (a.percent ?? 0) - (b.percent ?? 0))} />
          </div>
        )}
      </section>

      {items.length > 0 && <section>
        <div className="panel-head">
          <h2>Your answers</h2>
          <div className="segments" role="group" aria-label="Filter answers">
            {FILTERS.map((item) => (
              <button aria-pressed={filter === item} key={item} onClick={() => setFilter(item)} type="button">{item} <span className="num">{counts[item]}</span></button>
            ))}
          </div>
        </div>
        {!shown.length && <p className="hint">{filter === "Flagged" ? "You didn’t flag any questions in this exam." : "Nothing to review here."}</p>}
        <ol className="review">
          {shown.map(({ answer, marks, missed, number, question }) => {
            const theory = typeOf(question) === "theory";
            const correctOption = question.correctIndex === undefined ? undefined : question.options?.[question.correctIndex];
            return (
              <li key={answer.questionId}>
                <div className="review-head">
                  <span>Question {number} · {question.topic}</span>
                  <span className="review-tags">
                    {answer.flagged && <span className="tag"><Flag aria-hidden="true" size={14} /> Flagged</span>}
                    {marks === null
                      ? <span className="tag tag-building"><Clock3 aria-hidden="true" size={15} /> To be marked</span>
                      : theory
                        ? <span className={`tag num ${missed ? "tag-building" : "tag-strong"}`}>{marks.earned} of {plural(marks.total, "mark")}</span>
                        : missed
                          ? <span className="tag tag-weak"><X aria-hidden="true" size={15} /> {answer.selectedIndex === null ? "Not answered" : "Incorrect"}</span>
                          : <span className="tag tag-strong"><Check aria-hidden="true" size={15} /> Correct</span>}
                  </span>
                </div>
                <p className="exam-text review-prompt">{question.prompt}</p>
                <dl className="review-answers">
                  <div><dt>Your answer</dt><dd className="exam-text">{theory
                    ? answer.response?.trim() || "No answer given"
                    : answer.selectedIndex === null ? "No answer given" : question.options?.[answer.selectedIndex]}</dd></div>
                  {!theory && missed && correctOption && <div><dt>Correct answer</dt><dd className="exam-text">{correctOption}</dd></div>}
                  {!theory && question.working && <div><dt>Working</dt><dd className="exam-text">{question.working}</dd></div>}
                  {theory && marks && answer.feedback && <div><dt>Teacher’s feedback</dt><dd>{answer.feedback}</dd></div>}
                </dl>
              </li>
            );
          })}
        </ol>
      </section>}
    </main>
  );
}
