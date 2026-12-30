import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Pill } from "@/components/motion";
import QuestionPicture from "@/components/QuestionPicture";
import AttemptTags from "@/components/staff/AttemptTags";
import { titleOf, type Save } from "@/components/staff/shared";
import { Dialog, Skeleton } from "@/components/ui";
import { formatClock, formatDate, marksFor, percentOf, plural, questionFor } from "@/lib/exam";
import { messageOf, request } from "@/lib/request";
import { typeOf } from "@/lib/subjects";
import type { Attempt } from "@/lib/types";

type Actions = { onClose: () => void; onMessage: (studentId: string) => void; onSave: Save };

/** Loads one attempt in full, since the dashboard only holds the scores. */
export default function AttemptReview({ attemptId, ...actions }: Actions & { attemptId: string }) {
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    request<{ attempt: Attempt }>(`/api/staff/attempts/${attemptId}`)
      .then((result) => { if (!cancelled) setAttempt(result.attempt); })
      .catch((reason: unknown) => { if (!cancelled) setError(messageOf(reason)); });
    return () => { cancelled = true; };
  }, [attemptId]);
  if (attempt) return <Review attempt={attempt} {...actions} />;
  return (
    <Dialog onClose={actions.onClose} title={error ? "This exam can’t be opened" : "Opening the exam"} wide>
      {error ? <p role="alert">{error}</p> : <Skeleton label="Loading the answers…" rows={5} />}
    </Dialog>
  );
}

function Review({ attempt, onClose, onMessage, onSave }: Actions & { attempt: Attempt }) {
  const items = attempt.answers.flatMap((answer, index) => {
    const question = questionFor(attempt, answer.questionId);
    return question ? [{ answer, number: index + 1, question, theory: typeOf(question) === "theory" }] : [];
  });
  const theoryIds = items.filter((item) => item.theory).map((item) => item.question.id);
  const [marks, setMarks] = useState<Record<string, number | null>>(() =>
    Object.fromEntries(items.map(({ answer }) => [answer.questionId, answer.awardedMarks ?? null])),
  );
  const [feedback, setFeedback] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map(({ answer }) => [answer.questionId, answer.feedback ?? ""])),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [retaking, setRetaking] = useState(false);
  const percent = percentOf(attempt);
  const unmarked = theoryIds.filter((id) => marks[id] === null).length;
  const running = theoryIds.reduce((sum, id) => sum + (marks[id] ?? 0), 0);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const answers = theoryIds.map((id) => ({ questionId: id, awardedMarks: marks[id] ?? 0, feedback: feedback[id] }));
      await onSave(() => request(`/api/staff/attempts/${attempt.id}/mark`, "POST", { answers }), `Marks saved for ${attempt.studentName}.`);
      onClose();
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };
  const allowRetake = async () => {
    setSaving(true);
    setError("");
    try {
      await onSave(() => request(`/api/staff/attempts/${attempt.id}/retake`, "POST"), `${attempt.studentName} can sit this exam again while it’s open.`);
      onClose();
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };

  return (
    <Dialog
      opened
      description={`${titleOf(attempt)} · ${attempt.subject} · ${formatDate(attempt.createdAt)} · ${formatClock(attempt.durationSeconds)} taken`}
      onClose={onClose}
      title={`${attempt.studentName}: ${percent === null ? "to be marked" : `${percent}% (${attempt.score} of ${attempt.total})`}`}
      wide
    >
      <form onSubmit={save}>
        <div className="button-row">
          {attempt.studentId && <button className="btn btn-outline btn-small" onClick={() => onMessage(attempt.studentId!)} type="button">Message {attempt.studentName}</button>}
          {attempt.examId && <button className="btn btn-outline btn-small" disabled={saving} onClick={() => retaking ? void allowRetake() : setRetaking(true)} type="button">{retaking ? "Yes, set this attempt aside" : "Let them sit it again"}</button>}
          {(attempt.warnings > 0 || attempt.reopened || attempt.lateSeconds || attempt.collected) && <AttemptTags attempt={attempt} />}
        </div>
        {retaking && <p className="hint">This attempt stops counting and {attempt.studentName} can start the exam from the beginning, if it is still open.</p>}
        {error && !theoryIds.length && <p className="form-error" role="alert">{error}</p>}
        <ol className="review review-admin">
          {items.map(({ answer, number, question, theory }) => {
            const result = marksFor(answer, question);
            const correct = result !== null && result.earned === result.total;
            const highest = question.marks ?? 1;
            return (
              <li key={question.id}>
                <div className="review-head">
                  <span>Question {number} · {question.topic}</span>
                  {!theory && (correct
                    ? <span className="tag tag-strong"><Check aria-hidden="true" size={15} /> Correct</span>
                    : <span className="tag tag-weak"><X aria-hidden="true" size={15} /> {answer.selectedIndex === null ? "Not answered" : "Incorrect"}</span>)}
                </div>
                <p className="exam-text review-prompt">{question.prompt}</p>
                <QuestionPicture image={question.image} />
                <dl className="review-answers">
                  <div><dt>Student’s answer</dt><dd className="exam-text">{theory
                    ? answer.response?.trim() || "No answer given"
                    : answer.selectedIndex === null ? "No answer given" : question.options?.[answer.selectedIndex]}</dd></div>
                  {!theory && !correct && <div><dt>Correct answer</dt><dd className="exam-text">{question.options?.[question.correctIndex ?? -1]}</dd></div>}
                  <div><dt>{theory ? "Mark scheme" : "Working"}</dt><dd className="exam-text">{question.working}</dd></div>
                </dl>
                {theory && (
                  <div className="marking">
                    <fieldset>
                      <legend>Marks out of {highest}</legend>
                      <div className="segments">
                        {Array.from({ length: highest + 1 }, (_, value) => (
                          <button aria-pressed={marks[question.id] === value} className="num" key={value} onClick={() => setMarks((current) => ({ ...current, [question.id]: value }))} type="button">{marks[question.id] === value && <Pill group={`marks-${question.id}`} />}{value}</button>
                        ))}
                      </div>
                    </fieldset>
                    <div className="field">
                      <label htmlFor={`feedback-${question.id}`}>Feedback for the student</label>
                      <textarea className="input" id={`feedback-${question.id}`} maxLength={1000} onChange={(event) => setFeedback((current) => ({ ...current, [question.id]: event.target.value }))} rows={2} value={feedback[question.id]} />
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {theoryIds.length > 0 && (
          <div className="marking-foot">
            <p>{unmarked ? `${plural(unmarked, "answer")} left to mark` : `Total: ${running} of ${attempt.total}`}</p>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="btn btn-primary" disabled={saving || unmarked > 0} type="submit">{saving ? "Saving…" : "Save marks"}</button>
          </div>
        )}
      </form>
    </Dialog>
  );
}
