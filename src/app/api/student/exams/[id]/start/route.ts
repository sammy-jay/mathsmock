import { shuffle } from "@/lib/exam";
import { questionsById } from "@/lib/server/bank";
import { HttpError, notFound, route } from "@/lib/server/http";
import { requireStudent } from "@/lib/server/session";
import { newAttempt, sittingFor } from "@/lib/server/sittings";
import { subjectName } from "@/lib/subjects";

/** Starts a set exam. The class, the dates and the single sitting are all enforced here. */
export const POST = route(async (_request, params: { params: Promise<{ id: string }> }) => {
  const context = await requireStudent();
  const { c, org, student } = context;
  const { id } = await params.params;
  const exam = await c.exams.findOne({ id, orgId: org.id, status: "published", classIds: { $in: student.classIds } });
  if (!exam) throw notFound("This exam isn’t set for you.");
  const now = new Date();
  if (new Date(exam.opensAt) > now) throw new HttpError(403, "This exam hasn’t opened yet.");
  if (new Date(exam.closesAt) <= now) throw new HttpError(403, "This exam has closed.");

  const questions = await questionsById(c, org, exam.questionIds);
  const attempt = newAttempt(context, exam.shuffleQuestions ? shuffle(questions) : questions, {
    subject: subjectName(exam.subject),
    seconds: exam.durationMinutes * 60,
    closesAt: exam.closesAt,
    shuffleOptions: exam.shuffleOptions,
    exam,
  });
  try {
    await c.attempts.insertOne({ ...attempt });
  } catch (error) {
    // The unique "sitting" index is what makes a second start impossible, even from two tabs at once.
    if (error instanceof Error && "code" in error && error.code === 11000) {
      throw new HttpError(409, "You’ve already started this exam.");
    }
    throw error;
  }
  return Response.json({ sitting: sittingFor(attempt, exam) }, { status: 201 });
});
