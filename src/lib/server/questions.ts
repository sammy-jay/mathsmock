import { badRequest, flag, integer, oneOf, text } from "@/lib/server/http";
import type { Question } from "@/lib/types";

export function readQuestion(body: Record<string, unknown>): Omit<Question, "id" | "orgId" | "createdBy"> {
  const type = oneOf(body.type, "section", ["mcq", "theory"] as const);
  const shared = {
    subject: text(body.subject, "Subject or course", 80),
    type,
    difficulty: oneOf(body.difficulty, "difficulty", ["simple", "average", "challenging"] as const),
    topic: text(body.topic, "Topic", 80),
    prompt: text(body.prompt, "Question", 1000),
    working: text(body.working, "Working or mark scheme", 5000, { optional: true }),
    active: flag(body.active, "Available in practice"),
  };
  if (type === "theory") return { ...shared, marks: integer(body.marks, "Marks", 1, 20) };
  if (!Array.isArray(body.options) || body.options.length !== 4) throw badRequest("Give exactly four options.");
  return {
    ...shared,
    options: body.options.map((option) => text(option, "Each option", 300)),
    correctIndex: integer(body.correctIndex, "Correct option", 0, 3),
  };
}
