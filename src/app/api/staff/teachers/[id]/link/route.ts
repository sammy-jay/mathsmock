import { notFound, route } from "@/lib/server/http";
import { sendInvite } from "@/lib/server/invites";
import { requireOwner } from "@/lib/server/session";

export const POST = route(async (_request, context: { params: Promise<{ id: string }> }) => {
  const { c, org } = await requireOwner();
  const { id } = await context.params;
  const teacher = await c.staff.findOne({ id, orgId: org.id, status: { $ne: "removed" } });
  if (!teacher) throw notFound("Teacher not found.");
  return Response.json(await sendInvite(c, teacher, org.name), { status: 201 });
});
