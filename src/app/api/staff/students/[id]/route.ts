import { requireSeats, studentSummary } from "@/lib/server/accounts";
import { requireClasses } from "@/lib/server/classes";
import { eraseStudent } from "@/lib/server/erase";
import { email, HttpError, idList, notFound, oneOf, readBody, route, text } from "@/lib/server/http";
import { classScope, requireOwner, requireStaff, revokeSessions, studentScope } from "@/lib/server/session";
import type { Student } from "@/lib/types";

export const PATCH = route(async (request, params: { params: Promise<{ id: string }> }) => {
  const context = await requireStaff();
  const { c, isOwner, org } = context;
  const { id } = await params.params;
  const student = await c.students.findOne({ $and: [await studentScope(context), { id }] });
  if (!student) throw notFound("Student not found.");
  const body = await readBody(request);
  const change: Partial<Student> = {};

  if (body.name !== undefined) change.name = text(body.name, "Name", 80);
  if (body.guardianEmail !== undefined) change.guardianEmail = body.guardianEmail ? email(body.guardianEmail) : "";
  if (body.classIds !== undefined) {
    const wanted = idList(body.classIds, "Class list", 50);
    await requireClasses(context, wanted);
    // A teacher changes only their own classes. The student's others stay as they are.
    const mine = await c.classes.find(classScope(context)).project<{ id: string }>({ id: 1 }).toArray();
    const mineIds = new Set(mine.map((item) => item.id));
    change.classIds = [...student.classIds.filter((classId) => !mineIds.has(classId)), ...wanted];
  }
  if (body.status !== undefined) {
    if (!isOwner) throw new HttpError(403, "Only an account owner can remove or restore students.");
    change.status = oneOf(body.status, "status", ["active", "removed"] as const);
    if (change.status === "active" && student.status === "removed") await requireSeats(c, org, 1);
  }
  if (Object.keys(change).length) await c.students.updateOne({ id, orgId: org.id }, { $set: change });
  if (change.status === "removed") await revokeSessions(c, id);
  if (change.name && change.name !== student.name) {
    await Promise.all([
      c.attempts.updateMany({ studentId: id, orgId: org.id }, { $set: { studentName: change.name } }),
      c.messages.updateMany({ studentId: id, orgId: org.id }, { $set: { studentName: change.name } }),
    ]);
  }
  return Response.json({ student: studentSummary({ ...student, ...change }) });
});

/** Deletes a removed student and everything they did, when a family asks for that. */
export const DELETE = route(async (_request, params: { params: Promise<{ id: string }> }) => {
  const { c, org } = await requireOwner();
  const student = await c.students.findOne({ id: (await params.params).id, orgId: org.id, status: "removed" });
  if (!student) throw notFound("Remove this student first.");
  await eraseStudent(c, student);
  return Response.json({ ok: true });
});
