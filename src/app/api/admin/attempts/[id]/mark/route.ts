import { requireAdmin } from "@/lib/admin-api";
import { databaseErrorResponse, getDatabase } from "@/lib/mongodb";
import type { Attempt, Question } from "@/lib/types";

type MarkInput = {
  questionId: string;
  awardedMarks: number;
  feedback: string;
};

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: { answers?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (
    !Array.isArray(body.answers) ||
    body.answers.some(
      (answer) =>
        !answer ||
        typeof answer.questionId !== "string" ||
        !Number.isInteger(answer.awardedMarks) ||
        answer.awardedMarks < 0 ||
        typeof answer.feedback !== "string" ||
        answer.feedback.length > 1000,
    )
  ) {
    return Response.json({ error: "Theory marks or feedback are invalid." }, { status: 400 });
  }

  try {
    const { id } = await context.params;
    const db = await getDatabase();
    const attempts = db.collection<Attempt>("attempts");
    const attempt = await attempts.findOne({ id, status: "completed" }, { projection: { _id: 0 } });
    if (!attempt) return Response.json({ error: "Completed attempt not found." }, { status: 404 });

    const questions = await db.collection<Question>("questions")
      .find({ id: { $in: attempt.answers.map((answer) => answer.questionId) } })
      .project<Question>({ _id: 0 })
      .toArray();
    const currentQuestionById = new Map(questions.map((question) => [question.id, question]));
    const questionById = new Map(
      attempt.questionSnapshots?.map((question) => [question.id, question]) ?? [],
    );
    for (const [questionId, question] of currentQuestionById) {
      if (!questionById.has(questionId)) questionById.set(questionId, question);
    }
    const theoryAnswers = attempt.answers.filter(
      (answer) => (questionById.get(answer.questionId)?.type ?? "mcq") === "theory",
    );
    const marks = body.answers as MarkInput[];
    if (
      !theoryAnswers.length ||
      marks.length !== theoryAnswers.length ||
      new Set(marks.map((answer) => answer.questionId)).size !== marks.length ||
      theoryAnswers.some((answer) => !marks.some((mark) => mark.questionId === answer.questionId)) ||
      marks.some((mark) => {
        const question = questionById.get(mark.questionId);
        return !question || (question.type ?? "mcq") !== "theory" || mark.awardedMarks > (question.marks ?? 1);
      })
    ) {
      return Response.json({ error: "Provide a valid mark and feedback for every theory response." }, { status: 400 });
    }

    const marksById = new Map(marks.map((answer) => [answer.questionId, answer]));
    const answers = attempt.answers.map((answer) => {
      const mark = marksById.get(answer.questionId);
      return mark ? { ...answer, awardedMarks: mark.awardedMarks, feedback: mark.feedback.trim() } : answer;
    });
    const score = answers.reduce((sum, answer) => {
      const question = questionById.get(answer.questionId);
      if (!question) return sum;
      if ((question.type ?? "mcq") === "theory") return sum + (answer.awardedMarks ?? 0);
      return sum + (question.correctIndex === answer.selectedIndex ? 1 : 0);
    }, 0);
    const total = answers.reduce((sum, answer) => {
      const question = questionById.get(answer.questionId);
      return sum + ((question?.type ?? "mcq") === "theory" ? question?.marks ?? 1 : 1);
    }, 0);
    const result = await attempts.updateOne(
      { id, status: "completed" },
      { $set: { answers, score, total, markingStatus: "marked" } },
    );
    if (!result.matchedCount) return Response.json({ error: "Attempt changed while it was being marked." }, { status: 409 });
    return Response.json({ attempt: { ...attempt, answers, score, total, markingStatus: "marked" } });
  } catch (error) {
    return databaseErrorResponse(error);
  }
}
