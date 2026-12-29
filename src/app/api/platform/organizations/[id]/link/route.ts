import { createInvite } from "@/lib/server/accounts";
import { notFound, readBody, route, text } from "@/lib/server/http";
import { requirePlatformOwner } from "@/lib/server/session";

/** A new sign-in link for an owner who has lost their password or their first link. */
export const POST = route(async (request, context: { params: Promise<{ id: string }> }) => {
  const c = await requirePlatformOwner();
  const { id } = await context.params;
  const body = await readBody(request);
  const owner = await c.staff.findOne({ id: text(body.staffId, "Owner", 100), orgId: id, role: "owner", status: { $ne: "removed" } });
  if (!owner) throw notFound("Owner not found.");
  return Response.json({ token: await createInvite(c, owner) }, { status: 201 });
});
