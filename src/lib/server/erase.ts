import type { Collections } from "@/lib/server/collections";

/* Deleting for good, for when a person or a school asks for it. Everything else
   in the app only hides records, so that results are never lost by accident.
   Copies in backups go when those backups are deleted. */

/** Deletes a student and everything they did. */
export async function eraseStudent(c: Collections, { id, orgId, loginId }: { id: string; orgId: string; loginId: string }): Promise<void> {
  await Promise.all([
    c.sessions.deleteMany({ userId: id }),
    c.attempts.deleteMany({ studentId: id, orgId }),
    c.messages.deleteMany({ studentId: id, orgId }),
    c.throttles.deleteMany({ key: `student:${loginId}` }),
  ]);
  // Last, so that if anything above fails the student is still listed and it can be tried again.
  await c.students.deleteOne({ id, orgId });
}

/** Deletes an account and everyone in it. Its invoices stay, because tax law asks for them to be kept. */
export async function eraseOrganization(c: Collections, orgId: string): Promise<void> {
  const inAccount = { orgId };
  await Promise.all([
    c.sessions.deleteMany(inAccount), c.invites.deleteMany(inAccount), c.attempts.deleteMany(inAccount), c.messages.deleteMany(inAccount),
    c.exams.deleteMany(inAccount), c.questions.deleteMany(inAccount), c.images.deleteMany(inAccount), c.classes.deleteMany(inAccount), c.students.deleteMany(inAccount),
  ]);
  await c.staff.deleteMany(inAccount);
  await c.organizations.deleteOne({ id: orgId });
}
