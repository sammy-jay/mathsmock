import { requireSeats } from "@/lib/server/accounts";
import { eraseStudent } from "@/lib/server/erase";
import { email, notFound, oneOf, readBody, route } from "@/lib/server/http";
import { requireOrganization } from "@/lib/server/people";
import { requirePlatformOwner, revokeSessions } from "@/lib/server/session";

/** Removes a student or lets them back in, or changes their parent's email. Their results stay with the account either way. */
export const PATCH = route(async (request, context: { params: Promise<{ id: string }> }) => {
  const c = await requirePlatformOwner();
  const { id } = await context.params;
  const body = await readBody(request);
  const student = await c.students.findOne({ id });
  if (!student) throw notFound("Student not found.");
  if (body.guardianEmail !== undefined) {
    await c.students.updateOne({ id }, body.guardianEmail ? { $set: { guardianEmail: email(body.guardianEmail) } } : { $unset: { guardianEmail: "" } });
    return Response.json({ ok: true });
  }
  const status = oneOf(body.status, "status", ["active", "removed"] as const);
  if (status === "active" && student.status === "removed") {
    await requireSeats(c, await requireOrganization(c, student.orgId), 1, "Raise its student limit first.");
  }
  await c.students.updateOne({ id }, { $set: { status } });
  if (status === "removed") await revokeSessions(c, id);
  return Response.json({ ok: true });
});

/** Deletes a removed student and everything they did, when a family asks for that. */
export const DELETE = route(async (_request, context: { params: Promise<{ id: string }> }) => {
  const c = await requirePlatformOwner();
  const student = await c.students.findOne({ id: (await context.params).id, status: "removed" });
  if (!student) throw notFound("Remove this student first.");
  await eraseStudent(c, student);
  return Response.json({ ok: true });
});
