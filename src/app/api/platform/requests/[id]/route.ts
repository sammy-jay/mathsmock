import { notFound, oneOf, readBody, route } from "@/lib/server/http";
import { requirePlatformOwner } from "@/lib/server/session";

export const PATCH = route(async (request, context: { params: Promise<{ id: string }> }) => {
  const c = await requirePlatformOwner();
  const { id } = await context.params;
  const status = oneOf((await readBody(request)).status, "status", ["new", "dismissed"] as const);
  const result = await c.requests.updateOne({ id, status: { $ne: "approved" } }, { $set: { status } });
  if (!result.matchedCount) throw notFound("Request not found.");
  return Response.json({ ok: true });
});
