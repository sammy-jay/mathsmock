import { badRequest } from "@/lib/server/http";
import { marksFor } from "@/lib/exam";
import { typeOf } from "@/lib/subjects";
import type { Attempt, AttemptAnswer, QuestionSnapshot, TopicMark } from "@/lib/types";

/** Works out everything that follows from the answers and any marks given so far. */
export function mark(answers: AttemptAnswer[], questions: QuestionSnapshot[]) {
  const questionById = new Map(questions.map((question) => [question.id, question]));
  const topics = new Map<string, TopicMark>();
  let score = 0;
  let total = 0;
  let pending = false;
  for (const answer of answers) {
    const question = questionById.get(answer.questionId);
    if (!question) continue;
    total += typeOf(question) === "theory" ? question.marks ?? 1 : 1;
    const marks = marksFor(answer, question);
    if (!marks) {
      pending = true;
      continue;
    }
    score += marks.earned;
    const topic = topics.get(question.topic) ?? { topic: question.topic, earned: 0, total: 0 };
    topics.set(question.topic, { ...topic, earned: topic.earned + marks.earned, total: topic.total + marks.total });
  }
  return {
    score,
    total,
    markingStatus: pending ? ("pending" as const) : ("marked" as const),
    topicMarks: [...topics.values()],
  };
}

/**
 * Checks answers sent by a browser against the paper the student was given and
 * keeps only what a student may set. Marks and feedback belong to the teacher.
 */
export function readAnswers(value: unknown, questions: QuestionSnapshot[]): AttemptAnswer[] {
  const received = Array.isArray(value) ? (value as Partial<AttemptAnswer>[]) : [];
  const byId = new Map(received.map((answer) => [answer?.questionId, answer]));
  if (received.length !== questions.length || byId.size !== questions.length) {
    throw badRequest("The answers do not match the questions in this exam.");
  }
  return questions.map((question) => {
    const answer = byId.get(question.id);
    if (!answer) throw badRequest("The answers do not match the questions in this exam.");
    const theory = typeOf(question) === "theory";
    const selected = answer.selectedIndex ?? null;
    if (
      (selected !== null && (theory || !Number.isInteger(selected) || selected < 0 || selected >= (question.options?.length ?? 0))) ||
      (theory && (typeof answer.response !== "string" || answer.response.length > 5000)) ||
      typeof answer.flagged !== "boolean"
    ) {
      throw badRequest("One or more answers are invalid.");
    }
    return {
      questionId: question.id,
      selectedIndex: selected,
      ...(theory ? { response: answer.response } : {}),
      flagged: answer.flagged,
    };
  });
}

/** The fields that turn a sitting into a finished attempt. */
export function complete(attempt: Attempt, answers: AttemptAnswer[], warnings: number, now: Date) {
  const startedAt = new Date(attempt.startedAt ?? attempt.createdAt).getTime();
  const endsAt = attempt.endsAt ? new Date(attempt.endsAt).getTime() : startedAt + attempt.durationSeconds * 1000;
  return {
    answers,
    ...mark(answers, attempt.questionSnapshots ?? []),
    warnings,
    durationSeconds: Math.max(0, Math.round((Math.min(now.getTime(), endsAt) - startedAt) / 1000)),
    submittedAt: now.toISOString(),
    // The last moments of an exam are spent sending it, so allow for a slow network.
    lateSeconds: Math.max(0, Math.round((now.getTime() - endsAt) / 1000) - 30),
    status: "completed" as const,
  };
}
