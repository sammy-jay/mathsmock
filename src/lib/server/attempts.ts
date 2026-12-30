import { notFound } from "@/lib/server/http";
import { attemptScope, type StaffContext } from "@/lib/server/session";
import { withSubjectName } from "@/lib/subjects";
import type { Attempt } from "@/lib/types";

export async function findAttempt(context: StaffContext, id: string, status?: Attempt["status"]): Promise<Attempt> {
  const attempt = await context.c.attempts.findOne(
    { ...(await attemptScope(context)), id, ...(status ? { status } : {}) },
    { projection: { _id: 0 } },
  );
  if (!attempt) throw notFound("Exam attempt not found.");
  return withSubjectName(attempt);
}
