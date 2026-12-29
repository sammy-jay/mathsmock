import { randomUUID } from "node:crypto";

import { readQuestion } from "@/lib/server/questions";
import { readBody, route } from "@/lib/server/http";
import { requireStaff } from "@/lib/server/session";
import type { Question } from "@/lib/types";

export const POST = route(async (request) => {
  const { c, org, staff } = await requireStaff();
  const question: Question = {
    id: `USR-${randomUUID()}`,
    orgId: org.id,
    createdBy: staff.id,
    ...readQuestion(await readBody(request)),
  };
  await c.questions.insertOne({ ...question });
  return Response.json({ question }, { status: 201 });
});
