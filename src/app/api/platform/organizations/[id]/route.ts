import { eraseOrganization } from "@/lib/server/erase";
import { badRequest, HttpError, integer, notFound, oneOf, readBody, route, text } from "@/lib/server/http";
import { requireOrganization } from "@/lib/server/people";
import { requirePlatformOwner } from "@/lib/server/session";
import type { Organization } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

/** The end of the chosen day in Lagos, or no end date at all. */
function readEndDate(value: unknown): string | undefined {
  if (value === null || value === "") return undefined;
  const date = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T23:59:59+01:00`) : new Date(NaN);
  if (Number.isNaN(date.getTime())) throw badRequest("Choose a valid end date.");
  return date.toISOString();
}

export const PATCH = route(async (request, context: Context) => {
  const c = await requirePlatformOwner();
  const { id } = await context.params;
  const body = await readBody(request);
  const change: Partial<Organization> = {};
  if (body.name !== undefined) change.name = text(body.name, "Name", 120);
  if (body.studentLimit !== undefined) change.studentLimit = integer(body.studentLimit, "Student limit", 1, 20000);
  if (body.status !== undefined) change.status = oneOf(body.status, "status", ["active", "suspended"] as const);
  if (body.paidUntil !== undefined) change.paidUntil = readEndDate(body.paidUntil);
  if (!Object.keys(change).length) throw badRequest("There is nothing to change.");
  const { paidUntil, ...rest } = change;
  const result = await c.organizations.updateOne({ id }, {
    $set: { ...rest, ...(paidUntil ? { paidUntil } : {}) },
    ...("paidUntil" in change && !paidUntil ? { $unset: { paidUntil: "" } } : {}),
  });
  if (!result.matchedCount) throw notFound("Account not found.");
  // Suspended accounts already fail every check, so this only tidies up.
  if (change.status === "suspended") await c.sessions.deleteMany({ orgId: id });
  return Response.json({ ok: true });
});

/** Deletes a paused account for good. Its name has to be typed out, because this cannot be undone. */
export const DELETE = route(async (request, context: Context) => {
  const c = await requirePlatformOwner();
  const organization = await requireOrganization(c, (await context.params).id);
  const { name } = await readBody(request);
  if (organization.status !== "suspended") throw new HttpError(409, "Pause this account before deleting it.");
  if (name !== organization.name) throw badRequest("Type the account’s name exactly as it is shown.");
  await eraseOrganization(c, organization.id);
  return Response.json({ ok: true });
});
