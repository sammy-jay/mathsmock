import { findExam, readExam, requireSamePaper } from "@/lib/server/exams";
import { HttpError, readBody, route } from "@/lib/server/http";
import { requireStaff } from "@/lib/server/session";
import type { AttemptSummary, Student } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };
const sittings = (examId: string) => ({ examId, voided: { $ne: true } });

/** Everyone who should sit the exam, next to what they have handed in so far. */
export const GET = route(async (_request, params: Context) => {
  const context = await requireStaff();
  const { c, org } = context;
  const exam = await findExam(context, (await params.params).id);
  const [attempts, students] = await Promise.all([
    c.attempts.find({ orgId: org.id, ...sittings(exam.id) })
      .project<AttemptSummary>({ _id: 0, answers: 0, questionSnapshots: 0, optionOrders: 0 })
      .toArray(),
    c.students.find({ orgId: org.id, status: "active", classIds: { $in: exam.classIds } })
      .project<Pick<Student, "id" | "name">>({ _id: 0, id: 1, name: 1 })
      .toArray(),
  ]);
  // Someone who sat the exam and then changed class still belongs in its results.
  const roster = new Map(students.map((student) => [student.id, student]));
  for (const { studentId, studentName } of attempts) {
    if (studentId && !roster.has(studentId)) roster.set(studentId, { id: studentId, name: studentName });
  }
  return Response.json({
    attempts,
    roster: [...roster.values()].sort((first, second) => first.name.localeCompare(second.name)),
  });
});

export const PUT = route(async (request, params: Context) => {
  const context = await requireStaff();
  const { c } = context;
  const exam = await findExam(context, (await params.params).id);
  const change = await readExam(context, await readBody(request), exam);
  const sat = await c.attempts.countDocuments(sittings(exam.id));
  if (sat) requireSamePaper(exam, change);
  await c.exams.updateOne({ id: exam.id }, { $set: change });
  if (sat && change.title !== exam.title) await c.attempts.updateMany({ examId: exam.id }, { $set: { title: change.title } });
  return Response.json({ exam: { ...exam, ...change, sat } });
});

export const DELETE = route(async (_request, params: Context) => {
  const context = await requireStaff();
  const { c } = context;
  const exam = await findExam(context, (await params.params).id);
  if (await c.attempts.findOne({ examId: exam.id })) {
    throw new HttpError(409, "Students have sat this exam, so it can’t be deleted. Change its closing time to stop more sittings.");
  }
  await c.exams.deleteOne({ id: exam.id });
  return Response.json({ ok: true });
});
