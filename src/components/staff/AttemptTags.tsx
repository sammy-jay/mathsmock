import { plural } from "@/lib/exam";
import type { AttemptSummary, LiveAttempt } from "@/lib/types";

/** Anything about how an exam was sat that a teacher should know before trusting the score. */
export default function AttemptTags({ attempt }: { attempt: Pick<AttemptSummary, "warnings" | "lateSeconds" | "collected" | "reopened"> | LiveAttempt }) {
  const late = "lateSeconds" in attempt ? attempt.lateSeconds ?? 0 : 0;
  const collected = "collected" in attempt && attempt.collected;
  if (!attempt.warnings && !late && !collected && !attempt.reopened) return <span className="hint">None</span>;
  return (
    <span className="tags">
      {attempt.warnings > 0 && <span className="tag tag-alert">{plural(attempt.warnings, "warning")}</span>}
      {late > 0 && <span className="tag tag-building" title="Arrived after the time limit, which can happen when a connection drops.">{late < 60 ? "Under a minute" : `${Math.ceil(late / 60)} min`} late</span>}
      {collected && <span className="tag tag-building" title="The student never submitted, so the saved answers were collected.">Collected</span>}
      {Boolean(attempt.reopened) && <span className="tag" title="The page was closed or refreshed during the exam.">Reopened {attempt.reopened === 1 ? "once" : `${attempt.reopened} times`}</span>}
    </span>
  );
}
