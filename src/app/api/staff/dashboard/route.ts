import { ownQuestions } from "@/lib/server/bank";
import { staffSummary, studentSummary } from "@/lib/server/accounts";
import { mailReady } from "@/lib/server/config";
import { route } from "@/lib/server/http";
import { attemptScope, classScope, examScope, requireStaff, studentScope } from "@/lib/server/session";
import { withSubjectName } from "@/lib/subjects";
import type { AttemptSummary, ClassGroup, DashboardData, Exam, Staff, Student, TeacherMessage } from "@/lib/types";

const ATTEMPTS = 500;
const plain = { _id: 0 } as const;

export const GET = route(async () => {
  const context = await requireStaff();
  const { c, isOwner, org, staff } = context;
  const [team, classes, students, exams, attempts, questions, messages, activeStudents, sat] = await Promise.all([
    isOwner ? c.staff.find({ orgId: org.id, status: { $ne: "removed" } }).project<Staff>(plain).sort({ name: 1 }).toArray() : [staff],
    c.classes.find(classScope(context)).project<ClassGroup>(plain).sort({ name: 1 }).toArray(),
    c.students.find(await studentScope(context)).project<Student>(plain).sort({ name: 1 }).toArray(),
    c.exams.find(examScope(context)).project<Exam>(plain).sort({ opensAt: -1 }).toArray(),
    c.attempts.find({ ...(await attemptScope(context)), status: "completed" })
      .project<AttemptSummary>({ _id: 0, answers: 0, questionSnapshots: 0, optionOrders: 0 })
      .sort({ createdAt: -1 }).limit(ATTEMPTS).toArray(),
    ownQuestions(c, org),
    c.messages.find({ orgId: org.id, staffId: staff.id }).project<TeacherMessage>(plain).sort({ createdAt: -1 }).limit(500).toArray(),
    c.students.countDocuments({ orgId: org.id, status: "active" }),
    c.attempts.aggregate<{ _id: string; count: number }>([
      { $match: { orgId: org.id, examId: { $exists: true }, voided: { $ne: true } } },
      { $group: { _id: "$examId", count: { $sum: 1 } } },
    ]).toArray(),
  ]);
  const satById = new Map(sat.map((row) => [row._id, row.count]));
  const visibleClasses = new Set(classes.map((item) => item.id));
  const data: DashboardData = {
    me: { id: staff.id, name: staff.name, email: staff.email, role: staff.role },
    organization: { id: org.id, name: org.name, kind: org.kind, studentLimit: org.studentLimit, settings: org.settings, activeStudents, paidUntil: org.paidUntil },
    email: mailReady(),
    staff: team.map(staffSummary),
    classes,
    students: students.map((student) => ({
      ...studentSummary(student),
      classIds: student.classIds.filter((id) => visibleClasses.has(id)),
    })),
    exams: exams.map((exam) => ({ ...withSubjectName(exam), sat: satById.get(exam.id) ?? 0 })),
    attempts: attempts.map(withSubjectName),
    questions,
    hiddenQuestionIds: org.hiddenQuestionIds,
    messages,
  };
  return Response.json(data);
});
