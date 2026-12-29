import { badRequest, integer, notFound, readBody, route } from "@/lib/server/http";
import { readAnswers } from "@/lib/server/marking";
import { requireStudent } from "@/lib/server/session";

const GRACE_MS = 30_000;

/** Saves progress during an exam, so that a refresh or a power cut loses nothing. */
export const PATCH = route(async (request, params: { params: Promise<{ id: string }> }) => {
  const { c, org, student } = await requireStudent();
  const { id } = await params.params;
  const mine = { id, orgId: org.id, studentId: student.id, status: "active" as const, voided: { $ne: true } };
  const attempt = await c.attempts.findOne(mine);
  if (!attempt) throw notFound("This exam is no longer open.");
  if (attempt.endsAt && Date.now() > new Date(attempt.endsAt).getTime() + GRACE_MS) throw badRequest("Time is up for this exam.");
  const body = await readBody(request);
  const answers = readAnswers(body.answers, attempt.questionSnapshots ?? []);
  await c.attempts.updateOne(mine, {
    $set: {
      answers,
      currentQuestion: integer(body.currentQuestion, "Current question", 1, answers.length),
      lastActivityAt: new Date().toISOString(),
    },
    // Warnings only ever go up, whatever the browser says.
    $max: { warnings: integer(body.warnings, "Warnings", 0, 1000) },
  });
  return Response.json({ ok: true });
});
