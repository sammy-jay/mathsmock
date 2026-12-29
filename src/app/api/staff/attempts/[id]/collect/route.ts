import { findAttempt } from "@/lib/server/attempts";
import { HttpError, route } from "@/lib/server/http";
import { complete } from "@/lib/server/marking";
import { requireStaff } from "@/lib/server/session";

/** Hands in the answers saved so far, for a student whose time ran out before they submitted. */
export const POST = route(async (_request, params: { params: Promise<{ id: string }> }) => {
  const context = await requireStaff();
  const attempt = await findAttempt(context, (await params.params).id, "active");
  const now = new Date();
  const endsAt = attempt.endsAt
    ? new Date(attempt.endsAt)
    : new Date(new Date(attempt.startedAt ?? attempt.createdAt).getTime() + attempt.durationSeconds * 1000);
  if (endsAt > now) throw new HttpError(409, `${attempt.studentName} still has time left.`);
  const change = { ...complete(attempt, attempt.answers, attempt.warnings, now), lateSeconds: 0, collected: true };
  const result = await context.c.attempts.updateOne({ id: attempt.id, status: "active" }, { $set: change });
  if (!result.matchedCount) throw new HttpError(409, `${attempt.studentName} has just submitted this exam.`);
  return Response.json({ ok: true });
});
