import { randomUUID } from "node:crypto";

import type { Collections } from "@/lib/server/collections";
import { hashSecret, hashToken, newPin, newToken } from "@/lib/server/crypto";
import { badRequest, HttpError } from "@/lib/server/http";
import type { Credential, Organization, Staff, StaffSummary, Student, StudentSummary } from "@/lib/types";

const INVITE_DAYS = 7;

/** A single-use link for setting a password. Any earlier link for this person stops working. */
export async function createInvite(c: Collections, staff: Pick<Staff, "id" | "orgId">): Promise<string> {
  const token = newToken();
  await c.invites.deleteMany({ staffId: staff.id });
  await c.invites.insertOne({
    tokenHash: hashToken(token),
    staffId: staff.id,
    orgId: staff.orgId,
    expiresAt: new Date(Date.now() + INVITE_DAYS * 86_400_000),
  });
  return token;
}

const isDuplicate = (error: unknown) => error instanceof Error && "code" in error && error.code === 11000;

export async function createStaff(
  c: Collections,
  input: Pick<Staff, "orgId" | "name" | "email" | "role">,
): Promise<Staff> {
  const staff: Staff = { ...input, id: randomUUID(), status: "invited", createdAt: new Date().toISOString() };
  try {
    await c.staff.insertOne({ ...staff });
  } catch (error) {
    if (isDuplicate(error)) throw new HttpError(409, "This email already has a MathsMock account. Use a different one.");
    throw error;
  }
  return staff;
}

export function staffSummary(staff: Staff): StaffSummary {
  const { id, name, email, role, status, createdAt, lastSeenAt } = staff;
  return { id, name, email, role, status, createdAt, lastSeenAt };
}

export function studentSummary(student: Student): StudentSummary {
  const { id, name, loginId, classIds, status, createdAt, lastSeenAt, pinHash } = student;
  return { id, name, loginId, classIds, status, createdAt, lastSeenAt, hasPin: Boolean(pinHash) };
}

export async function requireSeats(c: Collections, org: Organization, wanted: number): Promise<void> {
  const used = await c.students.countDocuments({ orgId: org.id, status: "active" });
  if (used + wanted <= org.studentLimit) return;
  const left = Math.max(0, org.studentLimit - used);
  throw new HttpError(409, `Your plan covers ${org.studentLimit} students and has ${left} ${left === 1 ? "place" : "places"} left. Contact MathsMock to raise the limit.`);
}

/** Takes student numbers out of the organization's sequence, so that no two students share an ID. */
async function takeLoginIds(c: Collections, org: Organization, count: number): Promise<string[]> {
  const before = await c.organizations.findOneAndUpdate(
    { id: org.id },
    { $inc: { nextStudentNumber: count } },
    { returnDocument: "before" },
  );
  const first = before?.nextStudentNumber ?? org.nextStudentNumber;
  return Array.from({ length: count }, (_, index) => `${org.code}-${String(first + index).padStart(4, "0")}`);
}

export async function createStudents(c: Collections, org: Organization, names: string[], classIds: string[]): Promise<Student[]> {
  if (!names.length) return [];
  const loginIds = await takeLoginIds(c, org, names.length);
  const createdAt = new Date().toISOString();
  const students = names.map((name, index): Student => ({
    id: randomUUID(), orgId: org.id, name, loginId: loginIds[index], classIds, status: "active", createdAt,
  }));
  await c.students.insertMany(students.map((student) => ({ ...student })));
  return students;
}

/** Gives each student a new PIN and signs them out everywhere. PINs are only ever shown here. */
export async function issuePins(c: Collections, students: Pick<Student, "id" | "orgId" | "name" | "loginId">[]): Promise<Credential[]> {
  const issued = await Promise.all(students.map(async (student) => {
    const pin = newPin();
    return { student, pin, pinHash: await hashSecret(pin) };
  }));
  if (!issued.length) return [];
  const ids = students.map((student) => student.id);
  await c.students.bulkWrite(issued.map(({ student, pinHash }) => ({
    updateOne: { filter: { id: student.id, orgId: student.orgId }, update: { $set: { pinHash } } },
  })));
  await Promise.all([
    c.sessions.deleteMany({ userId: { $in: ids } }),
    c.throttles.deleteMany({ key: { $in: students.map((student) => studentThrottle(student.loginId)) } }),
  ]);
  return issued.map(({ student, pin }) => ({ studentId: student.id, name: student.name, loginId: student.loginId, pin }));
}

export const studentThrottle = (loginId: string) => `student:${loginId}`;

export function readPassword(value: unknown): string {
  if (typeof value !== "string" || value.length < 10) throw badRequest("Use a password of at least 10 characters.");
  if (value.length > 200) throw badRequest("Use a password of up to 200 characters.");
  return value;
}
