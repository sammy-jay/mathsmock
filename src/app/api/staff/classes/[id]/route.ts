import { readClass } from "@/lib/server/classes";
import { HttpError, notFound, readBody, route } from "@/lib/server/http";
import { requireOwner } from "@/lib/server/session";

type Context = { params: Promise<{ id: string }> };

export const PATCH = route(async (request, context: Context) => {
  const owner = await requireOwner();
  const { id } = await context.params;
  const group = await owner.c.classes.findOneAndUpdate(
    { id, orgId: owner.org.id },
    { $set: await readClass(owner, await readBody(request), id) },
    { returnDocument: "after", projection: { _id: 0 } },
  );
  if (!group) throw notFound("Class not found.");
  return Response.json({ class: group });
});

export const DELETE = route(async (_request, context: Context) => {
  const { c, org } = await requireOwner();
  const { id } = await context.params;
  if (await c.exams.findOne({ orgId: org.id, classIds: id })) {
    throw new HttpError(409, "Exams have been set for this class, so it can’t be deleted. You can rename it instead.");
  }
  const result = await c.classes.deleteOne({ id, orgId: org.id });
  if (!result.deletedCount) throw notFound("Class not found.");
  await c.students.updateMany({ orgId: org.id }, { $pull: { classIds: id } });
  return Response.json({ ok: true });
});
