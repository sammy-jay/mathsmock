import { randomUUID } from "node:crypto";

import { readClass } from "@/lib/server/classes";
import { readBody, route } from "@/lib/server/http";
import { requireOwner } from "@/lib/server/session";
import type { ClassGroup } from "@/lib/types";

export const POST = route(async (request) => {
  const context = await requireOwner();
  const group: ClassGroup = {
    id: randomUUID(),
    orgId: context.org.id,
    ...(await readClass(context, await readBody(request))),
    createdAt: new Date().toISOString(),
  };
  await context.c.classes.insertOne({ ...group });
  return Response.json({ class: group }, { status: 201 });
});
