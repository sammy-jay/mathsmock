import { randomUUID } from "node:crypto";

import { contactsFor } from "@/lib/server/contacts";
import { HttpError, readBody, route, text } from "@/lib/server/http";
import { requireStudent } from "@/lib/server/session";
import type { TeacherMessage } from "@/lib/types";

export const POST = route(async (request) => {
  const context = await requireStudent();
  const { c, org, student } = context;
  const body = await readBody(request);
  const message = text(body.message, "Message", 1000);
  const staffId = text(body.staffId, "Teacher", 100);
  const staff = await c.staff.findOne({ id: staffId, orgId: org.id, status: "active" });
  const allowed = staff && (
    (await contactsFor(context)).some((contact) => contact.id === staffId) ||
    (await c.messages.findOne({ studentId: student.id, staffId, sender: "teacher" }))
  );
  if (!allowed) throw new HttpError(403, "You can write to teachers of your own classes.");
  const item: TeacherMessage = {
    id: randomUUID(), orgId: org.id, studentId: student.id, studentName: student.name, staffId, staffName: staff.name,
    message, sender: "student", createdAt: new Date().toISOString(), read: false,
  };
  await c.messages.insertOne({ ...item });
  return Response.json({ message: item }, { status: 201 });
});

/** Marks everything from one teacher as read. */
export const PATCH = route(async (request) => {
  const { c, org, student } = await requireStudent();
  const staffId = text((await readBody(request)).staffId, "Teacher", 100);
  await c.messages.updateMany(
    { orgId: org.id, studentId: student.id, staffId, sender: "teacher", read: false },
    { $set: { read: true } },
  );
  return Response.json({ ok: true });
});
