import { typeOf, withSubjectName } from "@/lib/subjects";
import type { Attempt, Exam, Question, QuestionSnapshot } from "@/lib/types";

/** A question a student may see before submitting: no answer key, no mark scheme. */
export function withoutAnswers<T extends Question | QuestionSnapshot>(question: T): T {
  const visible = { ...question, working: "" };
  delete visible.correctIndex;
  if ("createdBy" in visible) delete visible.createdBy;
  if ("orgId" in visible) delete visible.orgId;
  return visible;
}

/**
 * A finished attempt as the student should receive it. Mark schemes are never
 * included. Until the teacher's release time there is no score at all, and with
 * solutions off the key is replaced by a right/wrong flag per answer.
 */
export function attemptForStudent(attempt: Attempt, showSolutions: boolean, exam: Exam | undefined, now: Date): Attempt {
  const visible: Attempt = { ...withSubjectName(attempt) };
  delete visible.optionOrders;
  delete visible.sitting;
  delete visible.orgId;
  const questions = attempt.questionSnapshots ?? [];
  const questionById = new Map(questions.map((question) => [question.id, question]));

  if (exam?.release === "closed" && new Date(exam.closesAt) > now) {
    // Classmates may still be sitting this paper, so the questions stay back too.
    delete visible.topicMarks;
    delete visible.questionSnapshots;
    return {
      ...visible,
      score: 0,
      heldUntil: exam.closesAt,
      answers: attempt.answers.map(({ questionId, selectedIndex, response, flagged }) => ({
        questionId, selectedIndex, ...(response === undefined ? {} : { response }), flagged,
      })),
    };
  }
  if (exam ? exam.showSolutions : showSolutions) {
    return {
      ...visible,
      questionSnapshots: questions.map((question) => (typeOf(question) === "theory" ? { ...question, working: "" } : question)),
    };
  }
  return {
    ...visible,
    answers: attempt.answers.map((answer) => {
      const question = questionById.get(answer.questionId);
      return question && typeOf(question) === "mcq"
        ? { ...answer, correct: question.correctIndex === answer.selectedIndex }
        : answer;
    }),
    questionSnapshots: questions.map(withoutAnswers),
  };
}
