import { createInvite } from "@/lib/server/accounts";
import { notFound, route } from "@/lib/server/http";
import { requireOwner } from "@/lib/server/session";

export const POST = route(async (_request, context: { params: Promise<{ id: string }> }) => {
  const { c, org } = await requireOwner();
  const { id } = await context.params;
  const teacher = await c.staff.findOne({ id, orgId: org.id, status: { $ne: "removed" } });
  if (!teacher) throw notFound("Teacher not found.");
  return Response.json({ token: await createInvite(c, teacher) }, { status: 201 });
});
