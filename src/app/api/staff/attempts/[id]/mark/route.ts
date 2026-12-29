import { findAttempt } from "@/lib/server/attempts";
import { badRequest, integer, readBody, route, text } from "@/lib/server/http";
import { mark } from "@/lib/server/marking";
import { requireStaff } from "@/lib/server/session";
import { typeOf } from "@/lib/subjects";

export const POST = route(async (request, params: { params: Promise<{ id: string }> }) => {
  const context = await requireStaff();
  const attempt = await findAttempt(context, (await params.params).id, "completed");
  const body = await readBody(request);
  const questions = attempt.questionSnapshots ?? [];
  const theory = new Map(questions.filter((question) => typeOf(question) === "theory").map((question) => [question.id, question]));
  const marks = new Map(
    (Array.isArray(body.answers) ? body.answers as Record<string, unknown>[] : []).map((answer) => {
      const question = theory.get(String(answer?.questionId));
      if (!question) throw badRequest("Marks can only be given for written answers.");
      return [question.id, {
        awardedMarks: integer(answer.awardedMarks, "Marks", 0, question.marks ?? 1),
        feedback: text(answer.feedback, "Feedback", 1000, { optional: true }),
      }] as const;
    }),
  );
  if (!marks.size || marks.size !== theory.size) throw badRequest("Mark every written answer before saving.");
  const answers = attempt.answers.map((answer) => ({ ...answer, ...marks.get(answer.questionId) }));
  const change = { answers, ...mark(answers, questions) };
  await context.c.attempts.updateOne({ id: attempt.id, status: "completed" }, { $set: change });
  return Response.json({ attempt: { ...attempt, ...change } });
});
