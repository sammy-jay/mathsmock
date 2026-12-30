import { route } from "@/lib/server/http";
import { mailReady } from "@/lib/server/config";
import { platformSettings } from "@/lib/server/platform";
import { requirePlatformOwner } from "@/lib/server/session";
import type { AccessRequest, Attempt, ClassGroup, Invoice, Organization, PlatformData, Staff } from "@/lib/types";

const WEEKS = 8;
const WEEK_MS = 7 * 86_400_000;

type Tally = { count: number; seen?: string | null };

export const GET = route(async () => {
  const c = await requirePlatformOwner();
  const now = Date.now();
  const starts = Array.from({ length: WEEKS }, (_, index) => new Date(now - (WEEKS - index) * WEEK_MS).toISOString());
  const finishedExam = { status: "completed", orgId: { $exists: true }, voided: { $ne: true } };
  /** Counts per account, with the latest value of a date field. */
  const tally = async (name: "students" | "staff" | "exams" | "attempts", match: object, date = "lastSeenAt"): Promise<Map<string, Tally>> => {
    const rows = await c.db.collection(name)
      .aggregate<Tally & { _id: string }>([{ $match: match }, { $group: { _id: "$orgId", count: { $sum: 1 }, seen: { $max: `$${date}` } } }])
      .toArray();
    return new Map(rows.map((row) => [row._id, row]));
  };
  const earlier = { orgId: { $exists: false } };
  const [organizations, owners, classes, requests, students, teachers, exams, finished, lately, sittingNow, attempts, questions, names, invoices, { plans }] = await Promise.all([
    c.organizations.find().project<Organization>({ _id: 0 }).sort({ createdAt: -1 }).toArray(),
    c.staff.find({ role: "owner", status: { $ne: "removed" } }).project<Staff>({ _id: 0, id: 1, orgId: 1, name: 1, email: 1, status: 1 }).toArray(),
    c.classes.find().project<ClassGroup>({ _id: 0, id: 1, orgId: 1, name: 1 }).sort({ name: 1 }).toArray(),
    c.requests.find().project<AccessRequest>({ _id: 0 }).sort({ createdAt: -1 }).limit(200).toArray(),
    tally("students", { status: "active" }),
    tally("staff", { status: { $ne: "removed" } }),
    tally("exams", { status: "published" }),
    tally("attempts", finishedExam, "createdAt"),
    c.attempts.aggregate<{ _id: { orgId: string; week: number }; count: number }>([
      { $match: { ...finishedExam, createdAt: { $gte: starts[0] } } },
      // The number of week starts already passed says which week an exam belongs to.
      { $group: { _id: { orgId: "$orgId", week: { $size: { $filter: { input: starts, cond: { $gte: ["$createdAt", "$$this"] } } } } }, count: { $sum: 1 } } },
    ]).toArray(),
    c.attempts.countDocuments({ status: "active", endsAt: { $gt: new Date(now).toISOString() }, orgId: { $exists: true }, voided: { $ne: true } }),
    c.attempts.countDocuments(earlier),
    c.questions.countDocuments({ ...earlier, id: /^USR-/ }),
    c.db.collection<Attempt>("attempts").distinct("studentName", earlier),
    c.invoices.find().project<Invoice>({ _id: 0 }).sort({ createdAt: -1 }).limit(500).toArray(),
    platformSettings(c),
  ]);
  const sum = (rows: typeof lately) => rows.reduce((total, row) => total + row.count, 0);
  const data: PlatformData = {
    organizations: organizations.map(({ id, name, kind, code, status, studentLimit, createdAt, paidUntil }) => ({
      id, name, kind, code, status, studentLimit, createdAt, paidUntil,
      students: students.get(id)?.count ?? 0,
      teachers: teachers.get(id)?.count ?? 0,
      exams: exams.get(id)?.count ?? 0,
      finished: finished.get(id)?.count ?? 0,
      finishedLately: sum(lately.filter((row) => row._id.orgId === id)),
      lastActiveAt: [students, teachers, finished].flatMap((counts) => counts.get(id)?.seen ?? []).sort().at(-1),
      classes: classes.filter((item) => item.orgId === id).map((item) => ({ id: item.id, name: item.name })),
      owners: owners.filter((owner) => owner.orgId === id).map((owner) => ({ id: owner.id, name: owner.name, email: owner.email, status: owner.status })),
    })),
    requests,
    invoices,
    plans,
    email: mailReady(),
    sittingNow,
    weeks: starts.map((from, index) => ({ from, finished: sum(lately.filter((row) => row._id.week === index + 1)) })),
    earlier: { attempts, questions, students: new Set(names.map((name) => name.trim().toLowerCase())).size },
  };
  return Response.json(data);
});
