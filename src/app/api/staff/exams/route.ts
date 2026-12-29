import { randomUUID } from "node:crypto";

import { readExam } from "@/lib/server/exams";
import { readBody, route } from "@/lib/server/http";
import { requireStaff } from "@/lib/server/session";
import type { Exam } from "@/lib/types";

export const POST = route(async (request) => {
  const context = await requireStaff();
  const exam: Exam = {
    id: randomUUID(),
    orgId: context.org.id,
    createdBy: context.staff.id,
    ...(await readExam(context, await readBody(request))),
    createdAt: new Date().toISOString(),
  };
  await context.c.exams.insertOne({ ...exam });
  return Response.json({ exam: { ...exam, sat: 0 } }, { status: 201 });
});
