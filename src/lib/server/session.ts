import { cookies } from "next/headers";

import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/admin-auth";
import { collections, type Collections } from "@/lib/server/collections";
import { hashToken, newToken } from "@/lib/server/crypto";
import { HttpError } from "@/lib/server/http";
import type { Attempt, Exam, Organization, Staff, Student } from "@/lib/types";
import type { Filter } from "mongodb";

const COOKIE = { staff: "mathsmock_staff", student: "mathsmock_student" } as const;
// A shared school computer should not stay signed in as the last student for long.
const HOURS = { staff: 24 * 14, student: 12 } as const;

type Kind = keyof typeof COOKIE;

export async function startSession(c: Collections, kind: Kind, user: { id: string; orgId: string }): Promise<void> {
  const token = newToken();
  const maxAge = HOURS[kind] * 3600;
  await c.sessions.insertOne({
    tokenHash: hashToken(token),
    kind,
    userId: user.id,
    orgId: user.orgId,
    expiresAt: new Date(Date.now() + maxAge * 1000),
  });
  (await cookies()).set(COOKIE[kind], token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function endSession(c: Collections, kind: Kind): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE[kind])?.value;
  if (token) await c.sessions.deleteOne({ tokenHash: hashToken(token) });
  store.delete(COOKIE[kind]);
}

/** Signs a person out everywhere, after a reset or removal. */
export const revokeSessions = (c: Collections, userId: string) => c.sessions.deleteMany({ userId });

async function findSession(kind: Kind) {
  // Read the cookie first: at build time this is what marks the page as dynamic,
  // before anything tries to reach the database.
  const token = (await cookies()).get(COOKIE[kind])?.value;
  if (!token) return null;
  const c = await collections();
  const session = await c.sessions.findOne({ tokenHash: hashToken(token), kind, expiresAt: { $gt: new Date() } });
  return session && { c, session };
}

export type StaffContext = { c: Collections; org: Organization; staff: Staff; isOwner: boolean };
export type StudentContext = { c: Collections; org: Organization; student: Student };

export async function findStaff(): Promise<StaffContext | null> {
  const found = await findSession("staff");
  if (!found) return null;
  const { c, session } = found;
  const [staff, org] = await Promise.all([
    c.staff.findOne({ id: session.userId, orgId: session.orgId, status: "active" }),
    c.organizations.findOne({ id: session.orgId, status: "active" }),
  ]);
  return staff && org ? { c, org, staff, isOwner: staff.role === "owner" } : null;
}

export async function requireStaff(): Promise<StaffContext> {
  const context = await findStaff();
  if (!context) throw new HttpError(401, "Sign in to continue.");
  return context;
}

export async function requireOwner(): Promise<StaffContext> {
  const context = await requireStaff();
  if (!context.isOwner) throw new HttpError(403, "Only an account owner can do this.");
  return context;
}

export async function findStudent(): Promise<StudentContext | null> {
  const found = await findSession("student");
  if (!found) return null;
  const { c, session } = found;
  const [student, org] = await Promise.all([
    c.students.findOne({ id: session.userId, orgId: session.orgId, status: "active" }),
    c.organizations.findOne({ id: session.orgId, status: "active" }),
  ]);
  return student && org ? { c, org, student } : null;
}

export async function requireStudent(): Promise<StudentContext> {
  const context = await findStudent();
  if (!context) throw new HttpError(401, "Your session has ended. Sign in again.");
  return context;
}

export async function isPlatformOwner(): Promise<boolean> {
  return verifyAdminSession((await cookies()).get(ADMIN_COOKIE)?.value);
}

export async function requirePlatformOwner(): Promise<Collections> {
  if (!(await isPlatformOwner())) throw new HttpError(401, "Sign in to continue.");
  return collections();
}

/* What a member of staff may see. Owners see the whole organization. Teachers
   see the classes they teach, the exams they set, and practice by their students. */

export const classScope = ({ isOwner, org, staff }: StaffContext) =>
  isOwner ? { orgId: org.id } : { orgId: org.id, teacherIds: staff.id };

export async function studentScope(context: StaffContext): Promise<Filter<Student>> {
  const { c, isOwner, org } = context;
  if (isOwner) return { orgId: org.id };
  const classes = await c.classes.find(classScope(context)).project<{ id: string }>({ id: 1 }).toArray();
  return { orgId: org.id, classIds: { $in: classes.map((item) => item.id) } };
}

export const examScope = ({ isOwner, org, staff }: StaffContext): Filter<Exam> =>
  isOwner ? { orgId: org.id } : { orgId: org.id, createdBy: staff.id };

export async function attemptScope(context: StaffContext): Promise<Filter<Attempt>> {
  const { c, isOwner, org, staff } = context;
  const base = { orgId: org.id, voided: { $ne: true } };
  if (isOwner) return base;
  const students = await c.students.find(await studentScope(context)).project<{ id: string }>({ id: 1 }).toArray();
  return {
    ...base,
    $or: [
      { teacherId: staff.id },
      { examId: { $exists: false }, studentId: { $in: students.map((student) => student.id) } },
    ],
  };
}
