import { route } from "@/lib/server/http";
import { requirePlatformOwner } from "@/lib/server/session";
import type { AccessRequest, Attempt, Organization, PlatformData, Staff } from "@/lib/types";

export const GET = route(async () => {
  const c = await requirePlatformOwner();
  const countBy = async (name: "students" | "staff" | "exams", match: object) => {
    const rows = await c.db.collection(name)
      .aggregate<{ _id: string; count: number }>([{ $match: match }, { $group: { _id: "$orgId", count: { $sum: 1 } } }])
      .toArray();
    return new Map(rows.map((row) => [row._id, row.count]));
  };
  const earlier = { orgId: { $exists: false } };
  const [organizations, owners, requests, students, teachers, exams, attempts, questions, names] = await Promise.all([
    c.organizations.find().project<Organization>({ _id: 0 }).sort({ createdAt: -1 }).toArray(),
    c.staff.find({ role: "owner", status: { $ne: "removed" } }).project<Staff>({ _id: 0, id: 1, orgId: 1, name: 1, email: 1, status: 1 }).toArray(),
    c.requests.find().project<AccessRequest>({ _id: 0 }).sort({ createdAt: -1 }).limit(200).toArray(),
    countBy("students", { status: "active" }),
    countBy("staff", { status: { $ne: "removed" } }),
    countBy("exams", { status: "published" }),
    c.attempts.countDocuments(earlier),
    c.questions.countDocuments({ ...earlier, id: /^USR-/ }),
    c.db.collection<Attempt>("attempts").distinct("studentName", earlier),
  ]);
  const data: PlatformData = {
    organizations: organizations.map(({ id, name, kind, code, status, studentLimit, createdAt }) => ({
      id, name, kind, code, status, studentLimit, createdAt,
      students: students.get(id) ?? 0,
      teachers: teachers.get(id) ?? 0,
      exams: exams.get(id) ?? 0,
      owners: owners.filter((owner) => owner.orgId === id).map((owner) => ({ id: owner.id, name: owner.name, email: owner.email, status: owner.status })),
    })),
    requests,
    earlier: { attempts, questions, students: new Set(names.map((name) => name.trim().toLowerCase())).size },
  };
  return Response.json(data);
});
