import { randomUUID } from "node:crypto";

import { requireAdmin } from "@/lib/admin-api";
import { databaseErrorResponse, getDatabase } from "@/lib/mongodb";
import { SUBJECTS } from "@/lib/questions";
import type { Difficulty, Question, QuestionType } from "@/lib/types";

type QuestionInput = {
  subject?: unknown;
  type?: unknown;
  difficulty?: unknown;
  topic?: unknown;
  prompt?: unknown;
  options?: unknown;
  correctIndex?: unknown;
  working?: unknown;
  marks?: unknown;
};

function validateQuestion(input: QuestionInput, type: QuestionType): string | null {
  if (!Object.values(SUBJECTS).includes(input.subject as (typeof SUBJECTS)[keyof typeof SUBJECTS])) {
    return "Choose Mathematics, Physics, or Further Mathematics.";
  }
  if (!["simple", "average", "challenging"].includes(String(input.difficulty))) {
    return "Choose a question difficulty.";
  }
  if (typeof input.topic !== "string" || !input.topic.trim() || input.topic.length > 80) {
    return "A topic of up to 80 characters is required.";
  }
  if (typeof input.prompt !== "string" || !input.prompt.trim() || input.prompt.length > 1000) {
    return "A question of up to 1,000 characters is required.";
  }
  if (type === "mcq") {
    if (
      !Array.isArray(input.options) ||
      input.options.length !== 4 ||
      input.options.some((option) => typeof option !== "string" || !option.trim() || option.length > 300)
    ) {
      return "Provide exactly four answer options, each up to 300 characters.";
    }
    if (!Number.isInteger(input.correctIndex) || (input.correctIndex as number) < 0 || (input.correctIndex as number) > 3) {
      return "Choose the correct answer.";
    }
  } else if (!Number.isInteger(input.marks) || (input.marks as number) < 1 || (input.marks as number) > 20) {
    return "Theory questions need between 1 and 20 marks.";
  }
  if (typeof input.working !== "string" || input.working.length > 5000) {
    return "Working or mark scheme must be 5,000 characters or fewer.";
  }
  return null;
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let input: QuestionInput;
  try {
    input = (await request.json()) as QuestionInput;
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const type: QuestionType = input.type === "theory" ? "theory" : input.type === "mcq" ? "mcq" : "mcq";
  if (input.type !== undefined && input.type !== "mcq" && input.type !== "theory") {
    return Response.json({ error: "Choose MCQ or Theory." }, { status: 400 });
  }
  if (type === "theory" && input.subject !== SUBJECTS.physics) {
    return Response.json({ error: "Theory questions are only supported in Physics." }, { status: 400 });
  }
  const invalid = validateQuestion(input, type);
  if (invalid) return Response.json({ error: invalid }, { status: 400 });

  const question: Question = {
    id: `USR-${randomUUID()}`,
    subject: input.subject as string,
    type,
    difficulty: input.difficulty as Difficulty,
    topic: (input.topic as string).trim(),
    prompt: (input.prompt as string).trim(),
    ...(type === "mcq"
      ? {
          options: (input.options as string[]).map((option) => option.trim()),
          correctIndex: input.correctIndex as number,
        }
      : { marks: input.marks as number }),
    working: (input.working as string).trim(),
    active: true,
  };
  try {
    const db = await getDatabase();
    await db.collection<Question>("questions").insertOne(question);
    return Response.json({ question }, { status: 201 });
  } catch (error) {
    return databaseErrorResponse(error);
  }
}
