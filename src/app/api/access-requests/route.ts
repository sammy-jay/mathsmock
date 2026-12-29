import { randomUUID } from "node:crypto";

import { collections } from "@/lib/server/collections";
import { email, integer, oneOf, readBody, route, text } from "@/lib/server/http";
import { clientAddress, throttle } from "@/lib/server/throttle";

export const POST = route(async (request) => {
  const body = await readBody(request);
  const entry = {
    id: randomUUID(),
    organization: text(body.organization, "Name", 120),
    kind: oneOf(body.kind, "type of account", ["school", "centre", "family"] as const),
    name: text(body.name, "Your name", 80),
    email: email(body.email),
    phone: text(body.phone, "Phone number", 40, { optional: true }),
    students: integer(body.students, "Number of students", 1, 20000),
    note: text(body.note, "Note", 1000, { optional: true }),
    status: "new" as const,
    createdAt: new Date().toISOString(),
  };
  const c = await collections();
  await throttle(c, `request:${clientAddress(request)}`, 5, 60);
  await c.requests.insertOne(entry);
  return Response.json({ ok: true }, { status: 201 });
});
