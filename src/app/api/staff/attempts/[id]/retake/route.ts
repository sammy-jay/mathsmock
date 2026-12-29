import { findAttempt } from "@/lib/server/attempts";
import { badRequest, route } from "@/lib/server/http";
import { requireStaff } from "@/lib/server/session";

/** Sets this sitting aside so that the student can start the exam again. */
export const POST = route(async (_request, params: { params: Promise<{ id: string }> }) => {
  const context = await requireStaff();
  const attempt = await findAttempt(context, (await params.params).id);
  if (!attempt.examId) throw badRequest("Only an exam set by a teacher can be sat again this way.");
  await context.c.attempts.updateOne({ id: attempt.id }, { $set: { voided: true }, $unset: { sitting: "" } });
  return Response.json({ ok: true });
});
