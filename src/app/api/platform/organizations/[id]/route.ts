import { eraseOrganization } from "@/lib/server/erase";
import { badRequest, HttpError, integer, notFound, oneOf, readBody, route, text } from "@/lib/server/http";
import { describeTeachers, requireOrganization } from "@/lib/server/people";
import { requirePlatformOwner } from "@/lib/server/session";
import { finishedByWeek, weekStarts } from "@/lib/server/platform";
import type { AccountDetail, ClassGroup, Invoice, Organization, Staff } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

/** The end of the chosen day in Lagos, or no end date at all. */
function readEndDate(value: unknown): string | undefined {
  if (value === null || value === "") return undefined;
  const date = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T23:59:59+01:00`) : new Date(NaN);
  if (Number.isNaN(date.getTime())) throw badRequest("Choose a valid end date.");
  return date.toISOString();
}

/** Everything about one account that its line in the list leaves out. */
export const GET = route(async (_request, context: Context) => {
  const c = await requirePlatformOwner();
  const { id, notes } = await requireOrganization(c, (await context.params).id);
  const starts = weekStarts(Date.now());
  const [weeks, staff, classes, enrolled, invoices, neverSignedIn, withoutPin] = await Promise.all([
    finishedByWeek(c, starts, id),
    c.staff.find({ orgId: id, status: { $ne: "removed" } }).project<Staff>({ _id: 0, passwordHash: 0 }).collation({ locale: "en" }).sort({ role: 1, name: 1 }).toArray(),
    c.classes.find({ orgId: id }).project<ClassGroup>({ _id: 0 }).collation({ locale: "en" }).sort({ name: 1 }).toArray(),
    c.students.aggregate<{ _id: string; count: number }>([{ $match: { orgId: id, status: "active" } }, { $unwind: "$classIds" }, { $group: { _id: "$classIds", count: { $sum: 1 } } }]).toArray(),
    c.invoices.find({ orgId: id }).project<Invoice>({ _id: 0 }).sort({ createdAt: -1 }).limit(100).toArray(),
    c.students.countDocuments({ orgId: id, status: "active", pinHash: { $exists: true }, lastSeenAt: { $exists: false } }),
    c.students.countDocuments({ orgId: id, status: "active", pinHash: { $exists: false } }),
  ]);
  const detail: AccountDetail = {
    notes,
    weeks: starts.map((from, index) => ({ from, finished: weeks.reduce((sum, row) => sum + (row._id.week === index + 1 ? row.count : 0), 0) })),
    teachers: await describeTeachers(c, staff),
    classes: classes.map((item) => ({
      id: item.id,
      name: item.name,
      teachers: staff.filter((person) => item.teacherIds.includes(person.id)).map((person) => person.name),
      students: enrolled.find((row) => row._id === item.id)?.count ?? 0,
    })),
    invoices,
    neverSignedIn,
    withoutPin,
  };
  return Response.json(detail);
});

export const PATCH = route(async (request, context: Context) => {
  const c = await requirePlatformOwner();
  const { id } = await context.params;
  const body = await readBody(request);
  const change: Partial<Organization> = {};
  if (body.name !== undefined) change.name = text(body.name, "Name", 120);
  if (body.kind !== undefined) change.kind = oneOf(body.kind, "type of account", ["school", "centre", "family"] as const);
  if (body.phone !== undefined) change.phone = text(body.phone, "Phone number", 40, { optional: true });
  if (body.notes !== undefined) change.notes = text(body.notes, "Notes", 4000, { optional: true });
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
