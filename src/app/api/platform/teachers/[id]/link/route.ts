import { createInvite } from "@/lib/server/accounts";
import { notFound, route } from "@/lib/server/http";
import { requirePlatformOwner } from "@/lib/server/session";

/** A new sign-in link, for a lost password or first link. It also lets back in someone who was removed. */
export const POST = route(async (_request, context: { params: Promise<{ id: string }> }) => {
  const c = await requirePlatformOwner();
  const { id } = await context.params;
  const teacher = await c.staff.findOne({ id });
  if (!teacher) throw notFound("Teacher not found.");
  if (teacher.status === "removed") await c.staff.updateOne({ id }, { $set: { status: "invited" } });
  return Response.json({ token: await createInvite(c, teacher) }, { status: 201 });
});
