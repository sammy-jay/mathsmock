import { randomUUID } from "node:crypto";

import { readQuestions } from "@/lib/server/questions";
import { readBody, route } from "@/lib/server/http";
import { requireStaff } from "@/lib/server/session";
import type { Question } from "@/lib/types";

export const POST = route(async (request) => {
  const { c, org, staff } = await requireStaff();
  const [content] = await readQuestions(c, org.id, [await readBody(request)]);
  const question: Question = { id: `USR-${randomUUID()}`, orgId: org.id, createdBy: staff.id, ...content };
  await c.questions.insertOne({ ...question });
  return Response.json({ question }, { status: 201 });
});
