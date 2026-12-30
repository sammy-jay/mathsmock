import { levelOf } from "@/lib/levels";
import { contactsFor } from "@/lib/server/contacts";
import { route } from "@/lib/server/http";
import { requireStudent } from "@/lib/server/session";
import { attemptForStudent } from "@/lib/server/student-view";
import { subjectName, withSubjectName } from "@/lib/subjects";
import type { Attempt, ClassGroup, Exam, Staff, StudentData, StudentExam, TeacherMessage } from "@/lib/types";

export const GET = route(async () => {
  const context = await requireStudent();
  const { c, org, student } = context;
  const plain = { _id: 0 } as const;
  const now = new Date();
  const [classes, storedExams, attempts, messages, contacts] = await Promise.all([
    c.classes.find({ orgId: org.id, id: { $in: student.classIds } }).project<ClassGroup>(plain).sort({ name: 1 }).toArray(),
    c.exams.find({ orgId: org.id, status: "published", classIds: { $in: student.classIds } }).project<Exam>(plain).sort({ opensAt: 1 }).toArray(),
    c.attempts.find({ orgId: org.id, studentId: student.id, voided: { $ne: true } }).project<Attempt>(plain).sort({ createdAt: -1 }).limit(200).toArray(),
    c.messages.find({ orgId: org.id, studentId: student.id }).project<TeacherMessage>(plain).sort({ createdAt: 1 }).limit(500).toArray(),
    contactsFor(context),
  ]);

  const exams = storedExams.map(withSubjectName);

  // An exam already sat keeps its rules after the student moves to another class.
  const known = new Map(exams.map((exam) => [exam.id, exam]));
  const missing = [...new Set(attempts.flatMap((attempt) => attempt.examId && !known.has(attempt.examId) ? [attempt.examId] : []))];
  if (missing.length) {
    for (const exam of await c.exams.find({ orgId: org.id, id: { $in: missing } }).project<Exam>(plain).toArray()) known.set(exam.id, exam);
  }
  const setters = await c.staff
    .find({ orgId: org.id, id: { $in: [...new Set(exams.map((exam) => exam.createdBy))] } })
    .project<Pick<Staff, "id" | "name">>({ _id: 0, id: 1, name: 1 })
    .toArray();
  const setterName = new Map(setters.map((staff) => [staff.id, staff.name]));

  const list = exams.map((exam): StudentExam => {
    const attempt = attempts.find((item) => item.examId === exam.id);
    const ended = (attempt?.endsAt ? new Date(attempt.endsAt) : new Date(exam.closesAt)) <= now;
    const state = attempt
      ? attempt.status === "completed" || ended ? "finished" : "started"
      : new Date(exam.opensAt) > now ? "upcoming" : ended ? "missed" : "open";
    return {
      id: exam.id, title: exam.title, subject: exam.subject, instructions: exam.instructions, durationMinutes: exam.durationMinutes,
      opensAt: exam.opensAt, closesAt: exam.closesAt, release: exam.release, showSolutions: exam.showSolutions,
      warningLimit: exam.warningLimit, autoSubmitOnWarnings: exam.autoSubmitOnWarnings, fullscreenRequired: exam.fullscreenRequired,
      teacher: setterName.get(exam.createdBy) ?? "", questionCount: exam.questionIds.length, attemptId: attempt?.id, state,
      ...(state === "started" ? { endsAt: attempt?.endsAt } : {}),
    };
  });
  const practice = attempts.find((attempt) => attempt.status === "active" && !attempt.examId && attempt.endsAt && new Date(attempt.endsAt) > now);
  const data: StudentData = {
    student: { id: student.id, name: student.name, loginId: student.loginId },
    organization: { name: org.name, kind: org.kind, settings: org.settings },
    classes: classes.map((item) => item.name),
    levels: [...new Set(classes.flatMap((item) => levelOf(item) ?? []))].sort(),
    exams: list,
    attempts: attempts
      .filter((attempt) => attempt.status === "completed")
      .map((attempt) => attemptForStudent(attempt, org.settings.showSolutions, attempt.examId ? known.get(attempt.examId) : undefined, now)),
    unfinished: practice?.endsAt ? { id: practice.id, subject: subjectName(practice.subject), endsAt: practice.endsAt } : null,
    contacts,
    messages,
  };
  return Response.json(data);
});
