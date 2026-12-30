import { createStudents, requireSeats } from "@/lib/server/accounts";
import { isBuiltIn } from "@/lib/server/bank";
import { mark } from "@/lib/server/marking";
import { HttpError, notFound, route } from "@/lib/server/http";
import { requirePlatformOwner } from "@/lib/server/session";
import type { Question, Student } from "@/lib/types";

const nameKey = (name: string) => name.trim().toLowerCase();

/**
 * Moves everything recorded before organizations existed into this one. Students
 * then had only a name, so records with the same name become one student. Safe to
 * run again if it is interrupted: whatever has moved is skipped.
 */
export const POST = route(async (_request, context: { params: Promise<{ id: string }> }) => {
  const c = await requirePlatformOwner();
  const { id: orgId } = await context.params;
  const org = await c.organizations.findOne({ id: orgId });
  if (!org) throw notFound("Account not found.");
  const owner = await c.staff.findOne({ orgId, role: "owner", status: { $ne: "removed" } });
  if (!owner) throw new HttpError(409, "This account has no owner to receive the records.");

  const earlier = { orgId: { $exists: false } };
  const [attempts, messages, bank, enrolled] = await Promise.all([
    c.attempts.find(earlier).toArray(),
    c.messages.find(earlier).toArray(),
    c.questions.find(earlier).toArray(),
    c.students.find({ orgId }).toArray(),
  ]);

  const studentByName = new Map<string, Student>(enrolled.map((student) => [nameKey(student.name), student]));
  const names = new Map<string, string>();
  for (const { studentName } of [...attempts, ...messages]) {
    const key = nameKey(studentName);
    if (key && !studentByName.has(key) && !names.has(key)) names.set(key, studentName.trim());
  }
  await requireSeats(c, org, names.size, "Raise its student limit first.");
  for (const student of await createStudents(c, org, [...names.values()].map((name) => ({ name })), [])) studentByName.set(nameKey(student.name), student);

  const questionById = new Map<string, Question>(bank.map((question) => [question.id, question]));
  if (attempts.length) {
    await c.attempts.bulkWrite(attempts.map((attempt) => {
      const snapshots = attempt.questionSnapshots ??
        attempt.answers.flatMap((answer) => questionById.get(answer.questionId) ?? []);
      const student = studentByName.get(nameKey(attempt.studentName));
      return {
        updateOne: {
          filter: { _id: attempt._id, ...earlier },
          update: { $set: {
            orgId,
            questionSnapshots: snapshots,
            topicMarks: mark(attempt.answers, snapshots).topicMarks,
            ...(student ? { studentId: student.id } : {}),
          } },
        },
      };
    }));
  }
  if (messages.length) {
    await c.messages.bulkWrite(messages.map((message) => {
      const student = studentByName.get(nameKey(message.studentName));
      return {
        updateOne: {
          filter: { _id: message._id, ...earlier },
          update: { $set: { orgId, staffId: owner.id, staffName: owner.name, ...(student ? { studentId: student.id } : {}) } },
        },
      };
    }));
  }
  const hidden = bank.filter((question) => isBuiltIn(question.id) && question.active === false).map((question) => question.id);
  if (hidden.length) await c.organizations.updateOne({ id: orgId }, { $addToSet: { hiddenQuestionIds: { $each: hidden } } });
  // Old copies of the built-in questions stay where they are. Nothing reads them.
  const added = await c.questions.updateMany({ ...earlier, id: /^USR-/ }, { $set: { orgId, createdBy: owner.id } });
  return Response.json({ attempts: attempts.length, students: names.size, questions: added.modifiedCount });
});
