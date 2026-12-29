import { randomUUID } from "node:crypto";

import type { Collections } from "@/lib/server/collections";
import { hashSecret, hashToken, newPin, newToken } from "@/lib/server/crypto";
import { badRequest, HttpError, notFound, text } from "@/lib/server/http";
import type { Credential, Organization, Staff, StaffSummary, Student, StudentSummary } from "@/lib/types";

const INVITE_DAYS = 7;
const ENROL_BATCH = 100;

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

/** Adds someone to a team. A person who left can be invited back with the same email. */
export async function inviteStaff(c: Collections, input: Pick<Staff, "orgId" | "name" | "email" | "role">): Promise<{ staff: Staff; token: string }> {
  const { orgId, name, email, role } = input;
  const existing = await c.staff.findOne({ email });
  if (existing?.orgId === orgId && existing.status !== "removed") {
    throw new HttpError(409, `${existing.name} is already on this team with this email.`);
  }
  let staff: Staff;
  if (existing?.orgId === orgId) {
    await c.staff.updateOne({ id: existing.id }, { $set: { name, role, status: "invited" }, $unset: { passwordHash: "" } });
    staff = { ...existing, name, role, status: "invited" };
  } else {
    staff = await createStaff(c, input);
  }
  return { staff, token: await createInvite(c, staff) };
}

/** Ends a teacher's access. Their exams, questions and results stay with the account. */
export async function removeStaff(c: Collections, { id, orgId }: Pick<Staff, "id" | "orgId">): Promise<void> {
  const result = await c.staff.updateOne(
    { id, orgId, status: { $ne: "removed" } },
    { $set: { status: "removed" }, $unset: { passwordHash: "" } },
  );
  if (!result.matchedCount) throw notFound("Teacher not found.");
  await Promise.all([
    c.sessions.deleteMany({ userId: id }),
    c.invites.deleteMany({ staffId: id }),
    c.classes.updateMany({ orgId }, { $pull: { teacherIds: id } }),
  ]);
}

export function staffSummary(staff: Staff): StaffSummary {
  const { id, name, email, role, status, createdAt, lastSeenAt } = staff;
  return { id, name, email, role, status, createdAt, lastSeenAt };
}

export function studentSummary(student: Student): StudentSummary {
  const { id, name, loginId, classIds, status, createdAt, lastSeenAt, pinHash } = student;
  return { id, name, loginId, classIds, status, createdAt, lastSeenAt, hasPin: Boolean(pinHash) };
}

export async function requireSeats(c: Collections, org: Organization, wanted: number, advice = "Contact MathsMock to raise the limit."): Promise<void> {
  const used = await c.students.countDocuments({ orgId: org.id, status: "active" });
  if (used + wanted <= org.studentLimit) return;
  const left = Math.max(0, org.studentLimit - used);
  throw new HttpError(409, `This account covers ${org.studentLimit} students and has ${left} ${left === 1 ? "place" : "places"} left. ${advice}`);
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

/** Reads the list of names sent when enrolling students. */
export function readNames(value: unknown): string[] {
  if (!Array.isArray(value) || !value.length) throw badRequest("Enter at least one name.");
  if (value.length > ENROL_BATCH) throw badRequest(`Add up to ${ENROL_BATCH} students at a time.`);
  return value.map((name) => text(name, "Each name", 80));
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
