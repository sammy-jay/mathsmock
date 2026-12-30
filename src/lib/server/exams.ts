import { questionsById } from "@/lib/server/bank";
import { requirePaid } from "@/lib/server/billing";
import { requireClasses } from "@/lib/server/classes";
import { badRequest, flag, HttpError, idList, integer, notFound, oneOf, text } from "@/lib/server/http";
import { examScope, type StaffContext } from "@/lib/server/session";
import { withSubjectName } from "@/lib/subjects";
import type { Exam, ExamInput } from "@/lib/types";

const MAX_QUESTIONS = 100;

function readTime(value: unknown, label: string): string {
  const time = typeof value === "string" ? new Date(value) : new Date(NaN);
  if (Number.isNaN(time.getTime())) throw badRequest(`Choose a valid ${label}.`);
  return time.toISOString();
}

export async function readExam(context: StaffContext, body: Record<string, unknown>, existing?: Exam): Promise<ExamInput> {
  const exam: ExamInput = {
    title: text(body.title, "Title", 120),
    subject: text(body.subject, "Subject", 80),
    instructions: text(body.instructions, "Instructions", 2000, { optional: true }),
    questionIds: idList(body.questionIds, "Question list", MAX_QUESTIONS),
    classIds: idList(body.classIds, "Class list", 50),
    durationMinutes: integer(body.durationMinutes, "Duration in minutes", 1, 300),
    opensAt: readTime(body.opensAt, "opening time"),
    closesAt: readTime(body.closesAt, "closing time"),
    warningLimit: integer(body.warningLimit, "Warning limit", 1, 10),
    autoSubmitOnWarnings: flag(body.autoSubmitOnWarnings, "Submit at the warning limit"),
    fullscreenRequired: flag(body.fullscreenRequired, "Require full screen"),
    shuffleQuestions: flag(body.shuffleQuestions, "Shuffle questions"),
    shuffleOptions: flag(body.shuffleOptions, "Shuffle options"),
    release: oneOf(body.release, "time to release scores", ["submitted", "closed"] as const),
    showSolutions: flag(body.showSolutions, "Show solutions"),
    status: oneOf(body.status, "status", ["draft", "published"] as const),
  };
  if (exam.closesAt <= exam.opensAt) throw badRequest("The closing time must be after the opening time.");
  // Classes already on the exam may belong to another teacher when an owner set them.
  const added = exam.classIds.filter((id) => !existing?.classIds.includes(id));
  await requireClasses(context, added);
  if ((await questionsById(context.c, context.org, exam.questionIds)).length !== exam.questionIds.length) {
    throw badRequest("One of the chosen questions no longer exists. Take it out and save again.");
  }
  if (exam.status === "published") {
    // An exam that is already out can still be changed, so that nobody is stuck halfway through one.
    if (existing?.status !== "published") requirePaid(context.org);
    if (!exam.questionIds.length) throw badRequest("Add at least one question before publishing.");
    if (!exam.classIds.length) throw badRequest("Choose at least one class before publishing.");
  }
  return exam;
}

export async function findExam(context: StaffContext, id: string): Promise<Exam> {
  const exam = await context.c.exams.findOne({ ...examScope(context), id }, { projection: { _id: 0 } });
  if (!exam) throw notFound("Exam not found.");
  return withSubjectName(exam);
}

/** Once somebody has started, the paper has to stay the same for everybody else. */
export function requireSamePaper(before: Exam, after: ExamInput): void {
  const locked = ["subject", "durationMinutes", "warningLimit", "autoSubmitOnWarnings", "fullscreenRequired", "shuffleQuestions", "shuffleOptions", "status"] as const;
  if (locked.some((key) => before[key] !== after[key]) || before.questionIds.join() !== after.questionIds.join()) {
    throw new HttpError(409, "Students have started this exam, so only its title, instructions, classes, dates and result settings can change.");
  }
}
