import { seedQuestions } from "@/lib/questions";
import { route } from "@/lib/server/http";
import { requireStaff } from "@/lib/server/session";

/** The built-in questions, with answers. They only change with a new version, so a screen needs them once. */
export const GET = route(async () => {
  await requireStaff();
  return Response.json({ questions: seedQuestions });
});
