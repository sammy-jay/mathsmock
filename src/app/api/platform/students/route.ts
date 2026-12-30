import type { Filter } from "mongodb";

import { createStudents, issuePins, readNewStudents, requireSeats, studentSummary } from "@/lib/server/accounts";
import { badRequest, readBody, route, text } from "@/lib/server/http";
import { sendLogins } from "@/lib/server/invites";
import { AWAY_DAYS, organizationNames, readQuery, requireOrganization, searchFilter } from "@/lib/server/people";
import { requirePlatformOwner } from "@/lib/server/session";
import type { ClassGroup, PeoplePage, PlatformStudent, Student } from "@/lib/types";

const inStatus = (status: string): Filter<Student> => {
  if (status === "removed") return { status };
  if (status === "no-pin") return { status: "active", pinHash: { $exists: false } };
  if (status === "never") return { status: "active", lastSeenAt: { $exists: false } };
  if (status === "away") return { status: "active", lastSeenAt: { $lt: new Date(Date.now() - AWAY_DAYS * 86_400_000).toISOString() } };
  return { status: "active" };
};

export const GET = route(async (request) => {
  const c = await requirePlatformOwner();
  const query = readQuery(request);
  const filter = { ...searchFilter<Student>(["name", "loginId"], query), ...inStatus(query.status) };
  const [found, total] = await Promise.all([
    c.students.find(filter).project<Student>({ _id: 0 }).collation({ locale: "en" }).sort({ name: 1, id: 1 }).skip(query.skip).limit(query.pageSize).toArray(),
    c.students.countDocuments(filter),
  ]);
  const [names, classes, finished] = await Promise.all([
    organizationNames(c, found),
    c.classes.find({ id: { $in: [...new Set(found.flatMap((student) => student.classIds))] } }).project<ClassGroup>({ _id: 0, id: 1, name: 1 }).sort({ name: 1 }).toArray(),
    c.attempts.aggregate<{ _id: string; count: number }>([
      { $match: { studentId: { $in: found.map((student) => student.id) }, status: "completed", voided: { $ne: true } } },
      { $group: { _id: "$studentId", count: { $sum: 1 } } },
    ]).toArray(),
  ]);
  const page: PeoplePage<PlatformStudent> = {
    people: found.map((student) => {
      const { classIds, ...summary } = studentSummary(student);
      return {
        ...summary,
        orgId: student.orgId,
        organization: names.get(student.orgId) ?? "",
        classes: classes.filter((item) => classIds.includes(item.id)).map((item) => item.name),
        finished: finished.find((item) => item._id === student.id)?.count ?? 0,
      };
    }),
    total,
    pageSize: query.pageSize,
  };
  return Response.json(page);
});

/** Enrols students in an account and returns their PINs, which cannot be looked up again. */
export const POST = route(async (request) => {
  const c = await requirePlatformOwner();
  const body = await readBody(request);
  const organization = await requireOrganization(c, text(body.orgId, "Account", 100));
  const people = readNewStudents(body.names);
  const classId = text(body.classId, "Class", 100, { optional: true });
  if (classId && !(await c.classes.findOne({ id: classId, orgId: organization.id }))) throw badRequest("Choose a class in this account.");
  await requireSeats(c, organization, people.length, "Raise its student limit first.");
  const students = await createStudents(c, organization, people, classId ? [classId] : []);
  const credentials = await issuePins(c, students);
  return Response.json({ credentials, emailed: body.emailLogins === true ? await sendLogins(credentials, organization) : 0 }, { status: 201 });
});
