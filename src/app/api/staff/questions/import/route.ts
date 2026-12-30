import { randomUUID } from "node:crypto";

import { badRequest, readBody, route } from "@/lib/server/http";
import { readQuestions } from "@/lib/server/questions";
import { requireStaff } from "@/lib/server/session";
import type { Question } from "@/lib/types";

const MAX_QUESTIONS = 200;

/** Adds many questions at once. One that can't be used stops them all, so that nothing is half added. */
export const POST = route(async (request) => {
  const { c, org, staff } = await requireStaff();
  const { questions: bodies } = await readBody(request);
  if (!Array.isArray(bodies) || !bodies.length) throw badRequest("Choose at least one question to add.");
  if (bodies.length > MAX_QUESTIONS) throw badRequest(`Add up to ${MAX_QUESTIONS} questions at a time.`);
  if (bodies.some((body) => typeof body !== "object" || body === null)) throw badRequest("One of these questions is invalid.");
  const questions = (await readQuestions(c, org.id, bodies)).map((content): Question => ({
    id: `USR-${randomUUID()}`, orgId: org.id, createdBy: staff.id, ...content,
  }));
  await c.questions.insertMany(questions.map((question) => ({ ...question })));
  return Response.json({ added: questions.length }, { status: 201 });
});
