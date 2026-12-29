import { randomUUID } from "node:crypto";

import { notFound, readBody, route, text } from "@/lib/server/http";
import { requireStaff, studentScope } from "@/lib/server/session";
import type { TeacherMessage } from "@/lib/types";

export const POST = route(async (request) => {
  const context = await requireStaff();
  const { c, org, staff } = context;
  const body = await readBody(request);
  const message = text(body.message, "Message", 1000);
  const id = text(body.studentId, "Student", 100);
  const student = await c.students.findOne({ $and: [await studentScope(context), { id, status: "active" }] });
  if (!student) throw notFound("Student not found.");
  const item: TeacherMessage = {
    id: randomUUID(), orgId: org.id, studentId: student.id, studentName: student.name, staffId: staff.id, staffName: staff.name,
    message, sender: "teacher", createdAt: new Date().toISOString(), read: false,
  };
  await c.messages.insertOne({ ...item });
  return Response.json({ message: item }, { status: 201 });
});

/** Marks everything from one student as read. */
export const PATCH = route(async (request) => {
  const { c, org, staff } = await requireStaff();
  const studentId = text((await readBody(request)).studentId, "Student", 100);
  await c.messages.updateMany(
    { orgId: org.id, staffId: staff.id, studentId, sender: "student", read: false },
    { $set: { read: true } },
  );
  return Response.json({ ok: true });
});
