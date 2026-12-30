import type { Filter } from "mongodb";

import type { Collections } from "@/lib/server/collections";
import { HttpError, notFound } from "@/lib/server/http";
import { staffSummary } from "@/lib/server/accounts";
import type { ClassGroup, Organization, PlatformTeacher, Staff } from "@/lib/types";

/* Finding teachers and students across every account, for the platform's own admin. */

const PAGE_SIZE = 30;
const MAX_SEARCH = 80;
export const AWAY_DAYS = 30;

type Searchable = { orgId: string };

export function readQuery(request: Request) {
  const params = new URL(request.url).searchParams;
  const page = Number(params.get("page"));
  return {
    orgId: params.get("org") ?? "",
    status: params.get("status") ?? "",
    words: (params.get("q") ?? "").slice(0, MAX_SEARCH).trim().split(/\s+/).filter(Boolean),
    skip: Number.isInteger(page) && page > 0 && page < 10_000 ? page * PAGE_SIZE : 0,
    pageSize: PAGE_SIZE,
  };
}

/** Matches records in which every word appears in at least one of the fields. */
export function searchFilter<T extends Searchable>(fields: (keyof T & string)[], { orgId, words }: { orgId: string; words: string[] }): Filter<T> {
  const every = words.map((word) => {
    const pattern = { $regex: word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    return { $or: fields.map((field) => ({ [field]: pattern })) };
  });
  return { ...(orgId ? { orgId } : {}), ...(every.length ? { $and: every } : {}) } as Filter<T>;
}

export async function organizationNames(c: Collections, people: Searchable[]): Promise<Map<string, string>> {
  const ids = [...new Set(people.map((person) => person.orgId))];
  const found = await c.organizations.find({ id: { $in: ids } }).project<Pick<Organization, "id" | "name">>({ _id: 0, id: 1, name: 1 }).toArray();
  return new Map(found.map((item) => [item.id, item.name]));
}

/** Adds each person's account, classes and number of exams. */
export async function describeTeachers(c: Collections, found: Staff[]): Promise<PlatformTeacher[]> {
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
  return found.map((person) => ({
    ...staffSummary(person),
    orgId: person.orgId,
    organization: names.get(person.orgId) ?? "",
    classes: classes.filter((item) => item.teacherIds.includes(person.id)).map((item) => item.name),
    exams: exams.find((item) => item._id === person.id)?.count ?? 0,
  }));
}

export async function familyIds(c: Collections): Promise<string[]> {
  return (await c.organizations.find({ kind: "family" }).project<Pick<Organization, "id">>({ _id: 0, id: 1 }).toArray()).map((item) => item.id);
}

export async function requireOrganization(c: Collections, id: string): Promise<Organization> {
  const organization = await c.organizations.findOne({ id });
  if (!organization) throw notFound("Account not found.");
  return organization;
}

/** Every account needs someone who can manage it. */
export async function requireAnotherOwner(c: Collections, staff: Staff): Promise<void> {
  if (staff.role !== "owner") return;
  const others = await c.staff.countDocuments({ orgId: staff.orgId, role: "owner", status: { $ne: "removed" }, id: { $ne: staff.id } });
  if (!others) throw new HttpError(409, `${staff.name} is the only owner of this account. Make someone else an owner first.`);
}
