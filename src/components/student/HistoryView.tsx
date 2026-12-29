import { ChevronRight } from "lucide-react";

import { Empty, ScoreTag } from "@/components/ui";
import { formatClock, formatDate, percentOf, plural } from "@/lib/exam";
import type { Attempt } from "@/lib/types";

export default function HistoryView({ attempts, onOpen, onPractise }: { attempts: Attempt[]; onOpen: (attempt: Attempt) => void; onPractise?: () => void }) {
  return (
    <>
      <header className="page-head"><div><h1>Results</h1><p>Open any exam to go through your answers and the working.</p></div></header>
      <section className="panel panel-flush">
        {attempts.length ? (
          <ul className="rows">
            {attempts.map((attempt) => (
              <li key={attempt.id}>
                <button className="row" onClick={() => onOpen(attempt)} type="button">
                  <span className="row-main">
                    <strong>{attempt.title ?? `${attempt.subject} practice`}</strong>
                    <small>{attempt.title && `${attempt.subject} · `}{formatDate(attempt.createdAt)} · {plural(attempt.answers.length, "question")} · {formatClock(attempt.durationSeconds)} taken</small>
                  </span>
                  {attempt.heldUntil ? <span className="tag">Score after {formatDate(attempt.heldUntil)}</span> : <ScoreTag percent={percentOf(attempt)} />}
                  <ChevronRight aria-hidden="true" size={20} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Empty action={onPractise && <button className="btn btn-primary" onClick={() => onPractise()} type="button">Set up a practice exam</button>} title="No exams yet">
            Every exam you finish is kept here.
          </Empty>
        )}
      </section>
    </>
  );
}
