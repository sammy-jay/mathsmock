import { randomUUID } from "node:crypto";

import { shuffle } from "@/lib/exam";
import { snapshot } from "@/lib/server/bank";
import { mark } from "@/lib/server/marking";
import type { StudentContext } from "@/lib/server/session";
import { withoutAnswers } from "@/lib/server/student-view";
import { subjectName, typeOf } from "@/lib/subjects";
import type { Attempt, Exam, ExamRules, Question, Sitting } from "@/lib/types";

export function newAttempt(
  { org, student }: StudentContext,
  questions: Question[],
  options: { subject: string; seconds: number; closesAt?: string; shuffleOptions: boolean; exam?: Exam },
): Attempt {
  const now = new Date();
  const endsAt = Math.min(
    now.getTime() + options.seconds * 1000,
    options.closesAt ? new Date(options.closesAt).getTime() : Infinity,
  );
  const answers = questions.map((question) => ({
    questionId: question.id,
    selectedIndex: null,
    ...(typeOf(question) === "theory" ? { response: "" } : {}),
    flagged: false,
  }));
  const snapshots = questions.map(snapshot);
  const { exam } = options;
  return {
    id: randomUUID(),
    orgId: org.id,
    studentId: student.id,
    studentName: student.name,
    ...(exam ? { examId: exam.id, teacherId: exam.createdBy, title: exam.title, sitting: `${exam.id}:${student.id}` } : {}),
    subject: options.subject,
    answers,
    questionSnapshots: snapshots,
    optionOrders: Object.fromEntries(questions.map((question) => {
      const positions = (question.options ?? []).map((_, position) => position);
      return [question.id, options.shuffleOptions ? shuffle(positions) : positions];
    })),
    score: 0,
    total: mark(answers, snapshots).total,
    warnings: 0,
    durationSeconds: Math.round((endsAt - now.getTime()) / 1000),
    createdAt: now.toISOString(),
    startedAt: now.toISOString(),
    endsAt: new Date(endsAt).toISOString(),
    lastActivityAt: now.toISOString(),
    currentQuestion: 1,
    status: "active",
  };
}

export function sittingFor(attempt: Attempt, rules: ExamRules): Sitting {
  const { warningLimit, autoSubmitOnWarnings, fullscreenRequired } = rules;
  const endsAt = new Date(attempt.endsAt ?? attempt.createdAt).getTime();
  return {
    attemptId: attempt.id,
    examId: attempt.examId,
    title: attempt.title ?? subjectName(attempt.subject),
    subject: subjectName(attempt.subject),
    questions: (attempt.questionSnapshots ?? []).map(withoutAnswers),
    orders: attempt.optionOrders ?? {},
    answers: attempt.answers,
    currentQuestion: attempt.currentQuestion ?? 1,
    warnings: attempt.warnings,
    secondsLeft: Math.max(0, Math.round((endsAt - Date.now()) / 1000)),
    rules: { warningLimit, autoSubmitOnWarnings, fullscreenRequired },
  };
}
