import { integer, notFound, readBody, route } from "@/lib/server/http";
import { complete, readAnswers } from "@/lib/server/marking";
import { requireStudent } from "@/lib/server/session";
import { attemptForStudent } from "@/lib/server/student-view";

export const POST = route(async (request, params: { params: Promise<{ id: string }> }) => {
  const { c, org, student } = await requireStudent();
  const { id } = await params.params;
  const mine = { id, orgId: org.id, studentId: student.id, voided: { $ne: true } };
  const options = { projection: { _id: 0 } } as const;
  const attempt = await c.attempts.findOne(mine, options);
  if (!attempt) throw notFound("This exam can’t be found. Your teacher may have asked you to sit it again.");

  if (attempt.status === "active") {
    const body = await readBody(request);
    const answers = readAnswers(body.answers, attempt.questionSnapshots ?? []);
    const warnings = Math.max(attempt.warnings, integer(body.warnings, "Warnings", 0, 1000));
    await c.attempts.updateOne({ ...mine, status: "active" }, { $set: complete(attempt, answers, warnings, new Date()) });
  }
  // Read it back, so that a retry or a second tab gets whatever was saved first.
  const [saved, exam] = await Promise.all([
    c.attempts.findOne(mine, options),
    attempt.examId ? c.exams.findOne({ id: attempt.examId, orgId: org.id }) : null,
  ]);
  if (!saved) throw notFound("This exam can’t be found.");
  return Response.json({ attempt: attemptForStudent(saved, org.settings.showSolutions, exam ?? undefined, new Date()) });
});
