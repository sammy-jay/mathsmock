import { useState } from "react";

import AttemptTags from "@/components/staff/AttemptTags";
import { timeAgo, timeLeft, titleOf, type Save } from "@/components/staff/shared";
import { Avatar, Empty } from "@/components/ui";
import { formatClock, formatDate } from "@/lib/exam";
import { messageOf, request } from "@/lib/request";
import type { LiveAttempt } from "@/lib/types";

const STRIP_LIMIT = 40;

export default function LiveView({ active, now, onMessage, onSave }: { active: LiveAttempt[]; now: number; onMessage: (studentId: string) => void; onSave: Save }) {
  const sitting = active.filter((attempt) => timeLeft(attempt, now) > 0);
  const unfinished = active.filter((attempt) => timeLeft(attempt, now) === 0);
  return (
    <>
      <header className="page-head"><div><h1>Live exams</h1><p>Everyone sitting an exam right now. Progress updates every 10 seconds.</p></div></header>
      {sitting.length ? (
        <div className="live-grid">
          {sitting.map((attempt) => {
            const left = timeLeft(attempt, now);
            const total = attempt.answered.length;
            const done = attempt.answered.filter(Boolean).length;
            return (
              <article className="panel live-card" key={attempt.id}>
                <div className="live-head">
                  <div><h2>{attempt.studentName}</h2><p>{titleOf(attempt)} · {attempt.subject}</p></div>
                  <strong className={`num ${left <= 60 ? "live-low" : ""}`}><span className="sr-only">Time left </span>{formatClock(left)}</strong>
                </div>
                {total <= STRIP_LIMIT
                  ? <div aria-hidden="true" className="live-strip">{attempt.answered.map((answered, index) => <span className={`num ${answered ? "done" : ""} ${index + 1 === (attempt.currentQuestion ?? 1) ? "here" : ""}`} key={index}>{index + 1}</span>)}</div>
                  : <div aria-hidden="true" className="topic-track"><span style={{ width: `${(done / total) * 100}%` }} /></div>}
                <p>On question {attempt.currentQuestion ?? 1}. {done} of {total} answered.</p>
                <div className="live-foot">
                  {attempt.warnings || attempt.reopened ? <AttemptTags attempt={attempt} /> : <span className="tag">No warnings</span>}
                  <small>Active {timeAgo(attempt.lastActivityAt ?? attempt.createdAt, now)}</small>
                  {attempt.studentId && <button className="btn btn-small btn-outline" onClick={() => onMessage(attempt.studentId!)} type="button">Message</button>}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="panel"><Empty title="Nobody is sitting an exam">When a student presses Start, they appear here with their time left, answers so far and any warnings.</Empty></section>
      )}
      {unfinished.length > 0 && (
        <section className="panel live-unfinished">
          <div className="panel-head"><div><h2>Time ran out before they submitted</h2><p>They may have closed the page or lost connection. Collect the answers saved so far to give them a score.</p></div></div>
          <ul className="rows rows-inset">
            {unfinished.map((attempt) => (
              <li className="row row-wrap" key={attempt.id}>
                <Avatar name={attempt.studentName} />
                <span className="row-main"><strong>{attempt.studentName}</strong><small>{titleOf(attempt)} · {attempt.subject} · started {formatDate(attempt.startedAt ?? attempt.createdAt)}</small></span>
                <span className="hint">{attempt.answered.filter(Boolean).length} of {attempt.answered.length} answered</span>
                <CollectButton attemptId={attempt.id} name={attempt.studentName} onSave={onSave} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export function CollectButton({ attemptId, name, onSave }: { attemptId: string; name: string; onSave: Save }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      {error && <span className="form-error" role="alert">{error}</span>}
      <button aria-label={`Collect answers from ${name}`} className="btn btn-small btn-outline" disabled={busy} onClick={async () => {
        setBusy(true);
        setError("");
        try {
          await onSave(() => request(`/api/staff/attempts/${attemptId}/collect`, "POST"), `Collected the answers from ${name}.`);
        } catch (reason) {
          setError(messageOf(reason));
        }
        setBusy(false);
      }} type="button">{busy ? "Collecting…" : "Collect answers"}</button>
    </>
  );
}
