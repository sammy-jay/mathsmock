import { bankFor } from "@/lib/server/bank";
import { route } from "@/lib/server/http";
import { requireStudent } from "@/lib/server/session";
import type { BankItem } from "@/lib/types";

/** What a student can choose from in practice. The questions themselves are only sent once an exam starts. */
export const GET = route(async () => {
  const { c, org } = await requireStudent();
  if (!org.settings.practiceEnabled) return Response.json({ questions: [] });
  const questions = (await bankFor(c, org))
    .filter((question) => question.active)
    .map(({ id, subject, level, type, topic, difficulty }): BankItem => ({ id, subject, level, type, topic, difficulty }));
  return Response.json({ questions });
});
