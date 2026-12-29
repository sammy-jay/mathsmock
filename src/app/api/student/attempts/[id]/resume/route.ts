import { HttpError, notFound, route } from "@/lib/server/http";
import { requireStudent } from "@/lib/server/session";
import { sittingFor } from "@/lib/server/sittings";

/** Reopens an exam after a refresh or a lost connection. The clock has kept running. */
export const POST = route(async (_request, params: { params: Promise<{ id: string }> }) => {
  const { c, org, student } = await requireStudent();
  const { id } = await params.params;
  const attempt = await c.attempts.findOneAndUpdate(
    { id, orgId: org.id, studentId: student.id, status: "active", voided: { $ne: true } },
    { $inc: { reopened: 1 }, $set: { lastActivityAt: new Date().toISOString() } },
    { returnDocument: "after" },
  );
  if (!attempt) throw notFound("This exam has already been handed in.");
  if (!attempt.endsAt || new Date(attempt.endsAt) <= new Date()) {
    throw new HttpError(409, "Time ran out for this exam. Your teacher can collect the answers you had saved.");
  }
  const exam = attempt.examId ? await c.exams.findOne({ id: attempt.examId, orgId: org.id }) : null;
  return Response.json({ sitting: sittingFor(attempt, exam ?? org.settings) });
});
