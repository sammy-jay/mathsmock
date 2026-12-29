import type { Filter } from "mongodb";

import type { Collections } from "@/lib/server/collections";
import { HttpError, notFound } from "@/lib/server/http";
import type { Organization, Staff } from "@/lib/types";

/* Finding teachers and students across every account, for the platform's own admin. */

const PAGE_SIZE = 50;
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
