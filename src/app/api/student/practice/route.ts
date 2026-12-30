import { questionsById } from "@/lib/server/bank";
import { requirePaid } from "@/lib/server/billing";
import { badRequest, HttpError, idList, readBody, route } from "@/lib/server/http";
import { requireStudent } from "@/lib/server/session";
import { newAttempt, sittingFor } from "@/lib/server/sittings";
import { subjectOf, typeOf } from "@/lib/subjects";

const MAX_QUESTIONS = 20;

export const POST = route(async (request) => {
  const context = await requireStudent();
  const { c, org } = context;
  const { settings } = org;
  if (!settings.practiceEnabled) throw new HttpError(403, "Practice exams are switched off. Ask your teacher about it.");
  requirePaid(org, "Practice is paused for your school. Ask your teacher about it.");
  const ids = idList((await readBody(request)).questionIds, "Question list", MAX_QUESTIONS);
  const questions = await questionsById(c, org, ids);
  if (!ids.length || questions.length !== ids.length || questions.some((question) => !question.active)) {
    throw badRequest("One of these questions is no longer available. Set up the exam again.");
  }
  if (new Set(questions.map(subjectOf)).size > 1 || new Set(questions.map(typeOf)).size > 1) {
    throw badRequest("A practice exam covers one subject and one section.");
  }
  const attempt = newAttempt(context, questions, {
    subject: subjectOf(questions[0]),
    seconds: questions.length * settings.secondsPerQuestion,
    shuffleOptions: settings.shuffleOptions,
  });
  await c.attempts.insertOne({ ...attempt });
  return Response.json({ sitting: sittingFor(attempt, settings) }, { status: 201 });
});
