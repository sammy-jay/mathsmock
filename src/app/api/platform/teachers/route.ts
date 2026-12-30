import type { Filter } from "mongodb";

import { inviteStaff, staffSummary } from "@/lib/server/accounts";
import { email, oneOf, readBody, route, text } from "@/lib/server/http";
import { AWAY_DAYS, organizationNames, readQuery, requireOrganization, searchFilter } from "@/lib/server/people";
import { sendInvite } from "@/lib/server/invites";
import { requirePlatformOwner } from "@/lib/server/session";
import type { ClassGroup, PeoplePage, PlatformTeacher, Staff } from "@/lib/types";

const inStatus = (status: string): Filter<Staff> => {
  if (status === "invited" || status === "removed") return { status };
  if (status === "away") return { status: "active", lastSeenAt: { $lt: new Date(Date.now() - AWAY_DAYS * 86_400_000).toISOString() } };
  return { status: { $ne: "removed" } };
};

export const GET = route(async (request) => {
  const c = await requirePlatformOwner();
  const query = readQuery(request);
  const filter = { ...searchFilter<Staff>(["name", "email"], query), ...inStatus(query.status) };
  const [found, total] = await Promise.all([
    c.staff.find(filter).project<Staff>({ _id: 0, passwordHash: 0 }).collation({ locale: "en" }).sort({ name: 1, id: 1 }).skip(query.skip).limit(query.pageSize).toArray(),
    c.staff.countDocuments(filter),
  ]);
  const ids = found.map((person) => person.id);
  const orgIds = [...new Set(found.map((person) => person.orgId))];
  const [names, classes, exams] = await Promise.all([
    organizationNames(c, found),
    c.classes.find({ orgId: { $in: orgIds }, teacherIds: { $in: ids } }).project<ClassGroup>({ _id: 0, name: 1, teacherIds: 1 }).sort({ name: 1 }).toArray(),
    c.exams.aggregate<{ _id: string; count: number }>([
      { $match: { orgId: { $in: orgIds }, createdBy: { $in: ids }, status: "published" } },
      { $group: { _id: "$createdBy", count: { $sum: 1 } } },
    ]).toArray(),
  ]);
  const page: PeoplePage<PlatformTeacher> = {
    people: found.map((person) => ({
      ...staffSummary(person),
      orgId: person.orgId,
      organization: names.get(person.orgId) ?? "",
      classes: classes.filter((item) => item.teacherIds.includes(person.id)).map((item) => item.name),
      exams: exams.find((item) => item._id === person.id)?.count ?? 0,
    })),
    total,
    pageSize: query.pageSize,
  };
  return Response.json(page);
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
