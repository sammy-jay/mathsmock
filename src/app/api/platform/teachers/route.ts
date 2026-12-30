import type { Filter } from "mongodb";

import { inviteStaff, staffSummary } from "@/lib/server/accounts";
import { email, oneOf, readBody, route, text } from "@/lib/server/http";
import { AWAY_DAYS, describeTeachers, familyIds, readQuery, requireOrganization, searchFilter } from "@/lib/server/people";
import { sendInvite } from "@/lib/server/invites";
import { requirePlatformOwner } from "@/lib/server/session";
import type { PeoplePage, PlatformTeacher, Staff } from "@/lib/types";

const inStatus = (status: string): Filter<Staff> => {
  if (status === "invited" || status === "removed") return { status };
  if (status === "away") return { status: "active", lastSeenAt: { $lt: new Date(Date.now() - AWAY_DAYS * 86_400_000).toISOString() } };
  return { status: { $ne: "removed" } };
};

/** Everyone who teaches. Parents who run a family account have a list of their own. */
export const GET = route(async (request) => {
  const c = await requirePlatformOwner();
  const query = readQuery(request);
  const filter: Filter<Staff> = { ...searchFilter<Staff>(["name", "email"], query), ...inStatus(query.status), $nor: [{ role: "owner", orgId: { $in: await familyIds(c) } }] };
  const [found, total] = await Promise.all([
    c.staff.find(filter).project<Staff>({ _id: 0, passwordHash: 0 }).collation({ locale: "en" }).sort({ name: 1, id: 1 }).skip(query.skip).limit(query.pageSize).toArray(),
    c.staff.countDocuments(filter),
  ]);
  return Response.json({ people: await describeTeachers(c, found), total, pageSize: query.pageSize } satisfies PeoplePage<PlatformTeacher>);
});

export const POST = route(async (request) => {
  const c = await requirePlatformOwner();
  const body = await readBody(request);
  const organization = await requireOrganization(c, text(body.orgId, "Account", 100));
  const staff = await inviteStaff(c, {
    orgId: organization.id,
    name: text(body.name, "Name", 80),
    email: email(body.email),
    role: oneOf(body.role ?? "teacher", "role", ["teacher", "owner"] as const),
  });
  return Response.json({ teacher: staffSummary(staff), ...(await sendInvite(c, staff, organization.name)) }, { status: 201 });
});
