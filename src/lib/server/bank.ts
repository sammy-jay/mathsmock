import type { Collections } from "@/lib/server/collections";
import { seedQuestions } from "@/lib/questions";
import { withSubjectName } from "@/lib/subjects";
import type { Organization, Question, QuestionSnapshot } from "@/lib/types";

const builtInById = new Map(seedQuestions.map((question) => [question.id, question]));
export const isBuiltIn = (id: string): boolean => builtInById.has(id);

/** The built-in questions, with this organization's hidden ones switched off, then its own. */
export async function bankFor(c: Collections, org: Organization): Promise<Question[]> {
  const hidden = new Set(org.hiddenQuestionIds);
  return [...seedQuestions.map((question) => ({ ...question, active: !hidden.has(question.id) })), ...(await ownQuestions(c, org))];
}

export async function ownQuestions(c: Collections, org: Organization): Promise<Question[]> {
  return (await c.questions.find({ orgId: org.id }).project<Question>({ _id: 0 }).toArray()).map(withSubjectName);
}

/** Questions by id, in the order asked for. Ids from another organization are simply not found. */
export async function questionsById(c: Collections, org: Organization, ids: string[]): Promise<Question[]> {
  const hidden = new Set(org.hiddenQuestionIds);
  const ownIds = ids.filter((id) => !isBuiltIn(id));
  const own = ownIds.length
    ? await c.questions.find({ orgId: org.id, id: { $in: ownIds } }).project<Question>({ _id: 0 }).toArray()
    : [];
  const byId = new Map(own.map((question) => [question.id, withSubjectName(question)]));
  return ids.flatMap((id) => {
    const builtIn = builtInById.get(id);
    return builtIn ? { ...builtIn, active: !hidden.has(id) } : byId.get(id) ?? [];
  });
}

export function snapshot(question: Question): QuestionSnapshot {
  const { id, subject, level, type, topic, difficulty, prompt, image, options, correctIndex, working, marks } = question;
  return {
    id, subject, type, topic, difficulty, prompt, working,
    ...(level ? { level } : {}),
    ...(image ? { image } : {}),
    ...(options ? { options, correctIndex } : {}),
    ...(marks === undefined ? {} : { marks }),
  };
}
