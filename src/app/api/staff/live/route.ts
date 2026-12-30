import { isAnswered } from "@/lib/exam";
import { route } from "@/lib/server/http";
import { attemptScope, requireStaff } from "@/lib/server/session";
import { withSubjectName } from "@/lib/subjects";
import type { Attempt, LiveAttempt } from "@/lib/types";

/** Exams in progress, and those that were started but never handed in. */
export const GET = route(async () => {
  const context = await requireStaff();
  const active = await context.c.attempts
    .find({ ...(await attemptScope(context)), status: "active" })
    .project<Attempt>({ _id: 0, questionSnapshots: 0, optionOrders: 0 })
    .sort({ createdAt: -1 })
    .limit(500)
    .toArray();
  const attempts = active.map(withSubjectName).map(({ id, studentId, studentName, examId, title, subject, createdAt, startedAt, endsAt, durationSeconds, warnings, reopened, currentQuestion, lastActivityAt, answers }): LiveAttempt => ({
    id, studentId, studentName, examId, title, subject, createdAt, startedAt, endsAt, durationSeconds, warnings, reopened, currentQuestion, lastActivityAt,
    answered: answers.map(isAnswered),
  }));
  return Response.json({ attempts });
});
