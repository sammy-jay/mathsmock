import type { Document } from "mongodb";

import type { Collections } from "@/lib/server/collections";
import { familyIds, organizationNames } from "@/lib/server/people";
import type { PlatformParent, Staff, Student } from "@/lib/types";

/* Parents have no record of their own. They are the people who run a family
   account, and the emails that schools keep on their students. One email is one
   parent, whichever of the two it comes from. */

type Child = Pick<Student, "id" | "name" | "loginId" | "orgId">;
type Row = { _id: string; owners: Pick<Staff, "id" | "name" | "orgId" | "status" | "lastSeenAt">[]; children: Child[] };

/** One row for each parent, before anything is searched or put in order. */
const everyParent = (families: string[]): Document[] => [
  { $match: { status: "active", guardianEmail: { $gt: "" } } },
  { $project: { _id: 0, email: { $toLower: "$guardianEmail" }, child: { id: "$id", name: "$name", loginId: "$loginId", orgId: "$orgId" } } },
  { $unionWith: { coll: "staff", pipeline: [
    { $match: { orgId: { $in: families }, role: "owner", status: { $ne: "removed" } } },
    { $project: { _id: 0, email: { $toLower: "$email" }, owner: { id: "$id", name: "$name", orgId: "$orgId", status: "$status", lastSeenAt: "$lastSeenAt" } } },
  ] } },
  { $group: { _id: "$email", owners: { $push: "$owner" }, children: { $push: "$child" } } },
];

export async function countParents(c: Collections): Promise<number> {
  const [row] = await c.students.aggregate<{ count: number }>([...everyParent(await familyIds(c)), { $count: "count" }]).toArray();
  return row?.count ?? 0;
}

const inStatus = (status: string): Document => {
  if (status === "family") return { "owners.0": { $exists: true } };
  if (status === "school") return { "children.0": { $exists: true } };
  if (status === "invited") return { "owners.status": "invited" };
  return {};
};

export async function findParents(c: Collections, query: { orgId: string; pageSize: number; skip: number; status: string; words: string[] }): Promise<{ people: PlatformParent[]; total: number }> {
  const matches: Document[] = query.words.map((word) => {
    const pattern = { $regex: word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    return { $or: ["_id", "owners.name", "children.name"].map((field) => ({ [field]: pattern })) };
  });
  if (query.orgId) matches.push({ $or: [{ "owners.orgId": query.orgId }, { "children.orgId": query.orgId }] });
  const [page] = await c.students.aggregate<{ rows: Row[]; count: { total: number }[] }>([
    ...everyParent(await familyIds(c)),
    { $match: { ...inStatus(query.status), ...(matches.length ? { $and: matches } : {}) } },
    // By name where there is one, and by email where there isn't.
    { $set: { sort: { $ifNull: [{ $first: "$owners.name" }, "$_id"] } } },
    { $sort: { sort: 1, _id: 1 } },
    { $facet: { rows: [{ $skip: query.skip }, { $limit: query.pageSize }], count: [{ $count: "total" }] } },
  ], { collation: { locale: "en" } }).toArray();

  const orgIds = page.rows.flatMap((row) => row.owners.map((owner) => owner.orgId));
  const ownChildren = orgIds.length
    ? await c.students.find({ orgId: { $in: orgIds }, status: "active" }).project<Child>({ _id: 0, id: 1, name: 1, loginId: 1, orgId: 1 }).sort({ name: 1 }).toArray()
    : [];
  const names = await organizationNames(c, [...page.rows.flatMap((row) => [...row.owners, ...row.children])]);
  return {
    total: page.count[0]?.total ?? 0,
    people: page.rows.map((row) => {
      const owner = row.owners[0];
      const children = [...ownChildren.filter((child) => child.orgId === owner?.orgId), ...row.children];
      return {
        email: row._id,
        ...(owner ? { name: owner.name, account: { staffId: owner.id, orgId: owner.orgId, organization: names.get(owner.orgId) ?? "", status: owner.status, lastSeenAt: owner.lastSeenAt } } : {}),
        // A child in the family's own account can also have this email on their record.
        children: [...new Map(children.map((child) => [child.id, { ...child, organization: names.get(child.orgId) ?? "" }])).values()],
      };
    }),
  };
}
