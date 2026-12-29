import { bankFor } from "@/lib/server/bank";
import { route } from "@/lib/server/http";
import { requireStudent } from "@/lib/server/session";
import { withoutAnswers } from "@/lib/server/student-view";

/** The questions a student can practise, without answers. */
export const GET = route(async () => {
  const { c, org } = await requireStudent();
  if (!org.settings.practiceEnabled) return Response.json({ questions: [] });
  const bank = await bankFor(c, org);
  return Response.json({ questions: bank.filter((question) => question.active).map(withoutAnswers) });
});
