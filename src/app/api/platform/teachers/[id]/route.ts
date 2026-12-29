import { removeStaff, staffSummary } from "@/lib/server/accounts";
import { notFound, oneOf, readBody, route, text } from "@/lib/server/http";
import { requireAnotherOwner } from "@/lib/server/people";
import { requirePlatformOwner } from "@/lib/server/session";

type Context = { params: Promise<{ id: string }> };

export const PATCH = route(async (request, context: Context) => {
  const c = await requirePlatformOwner();
  const { id } = await context.params;
  const teacher = await c.staff.findOne({ id, status: { $ne: "removed" } });
  if (!teacher) throw notFound("Teacher not found.");
  const body = await readBody(request);
  const change = {
    name: text(body.name, "Name", 80),
    role: oneOf(body.role, "role", ["teacher", "owner"] as const),
  };
  if (change.role !== "owner") await requireAnotherOwner(c, teacher);
  await c.staff.updateOne({ id }, { $set: change });
  return Response.json({ teacher: staffSummary({ ...teacher, ...change }) });
});

export const DELETE = route(async (_request, context: Context) => {
  const c = await requirePlatformOwner();
  const { id } = await context.params;
  const teacher = await c.staff.findOne({ id, status: { $ne: "removed" } });
  if (!teacher) throw notFound("Teacher not found.");
  await requireAnotherOwner(c, teacher);
  await removeStaff(c, teacher);
  return Response.json({ ok: true });
});
