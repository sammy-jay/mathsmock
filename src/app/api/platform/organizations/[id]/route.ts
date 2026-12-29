import { badRequest, integer, notFound, oneOf, readBody, route, text } from "@/lib/server/http";
import { requirePlatformOwner } from "@/lib/server/session";
import type { Organization } from "@/lib/types";

export const PATCH = route(async (request, context: { params: Promise<{ id: string }> }) => {
  const c = await requirePlatformOwner();
  const { id } = await context.params;
  const body = await readBody(request);
  const change: Partial<Organization> = {};
  if (body.name !== undefined) change.name = text(body.name, "Name", 120);
  if (body.studentLimit !== undefined) change.studentLimit = integer(body.studentLimit, "Student limit", 1, 20000);
  if (body.status !== undefined) change.status = oneOf(body.status, "status", ["active", "suspended"] as const);
  if (!Object.keys(change).length) throw badRequest("There is nothing to change.");
  const result = await c.organizations.updateOne({ id }, { $set: change });
  if (!result.matchedCount) throw notFound("Account not found.");
  // Suspended accounts already fail every check, so this only tidies up.
  if (change.status === "suspended") await c.sessions.deleteMany({ orgId: id });
  return Response.json({ ok: true });
});
