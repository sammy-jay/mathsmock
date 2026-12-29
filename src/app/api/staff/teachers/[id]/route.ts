import { staffSummary } from "@/lib/server/accounts";
import { HttpError, notFound, oneOf, readBody, route, text } from "@/lib/server/http";
import { requireOwner, revokeSessions } from "@/lib/server/session";

type Context = { params: Promise<{ id: string }> };

export const PATCH = route(async (request, context: Context) => {
  const { c, org, staff } = await requireOwner();
  const { id } = await context.params;
  const body = await readBody(request);
  const name = text(body.name, "Name", 80);
  const role = oneOf(body.role, "role", ["teacher", "owner"] as const);
  if (id === staff.id && role !== "owner") throw new HttpError(409, "You can’t take away your own owner access.");
  const teacher = await c.staff.findOneAndUpdate(
    { id, orgId: org.id, status: { $ne: "removed" } },
    { $set: { name, role } },
    { returnDocument: "after" },
  );
  if (!teacher) throw notFound("Teacher not found.");
  return Response.json({ teacher: staffSummary(teacher) });
});

/** Ends a teacher's access. Their exams, questions and results stay with the school. */
export const DELETE = route(async (_request, context: Context) => {
  const { c, org, staff } = await requireOwner();
  const { id } = await context.params;
  if (id === staff.id) throw new HttpError(409, "You can’t remove yourself.");
  const result = await c.staff.updateOne(
    { id, orgId: org.id, status: { $ne: "removed" } },
    { $set: { status: "removed" }, $unset: { passwordHash: "" } },
  );
  if (!result.matchedCount) throw notFound("Teacher not found.");
  await Promise.all([
    revokeSessions(c, id),
    c.invites.deleteMany({ staffId: id }),
    c.classes.updateMany({ orgId: org.id }, { $pull: { teacherIds: id } }),
  ]);
  return Response.json({ ok: true });
});
