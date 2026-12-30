import type { Collections } from "@/lib/server/collections";
import { LEVELS } from "@/lib/levels";
import { badRequest, flag, HttpError, integer, oneOf, text } from "@/lib/server/http";
import { readImages } from "@/lib/server/images";
import type { Question } from "@/lib/types";

type Content = Omit<Question, "id" | "orgId" | "createdBy">;

/** Reads questions as they were typed or imported. When there are several, an error says which one it is about. */
export async function readQuestions(c: Collections, orgId: string, bodies: Record<string, unknown>[]): Promise<Content[]> {
  const contents = bodies.map((body, index) => {
    try {
      return readQuestion(body);
    } catch (error) {
      if (bodies.length > 1 && error instanceof HttpError) throw new HttpError(error.status, `Question ${index + 1}: ${error.message}`);
      throw error;
    }
  });
  const images = await readImages(c, orgId, bodies.map((body) => body.image));
  return contents.map((content, index) => images[index] ? { ...content, image: images[index] } : content);
}

function readQuestion(body: Record<string, unknown>): Content {
  const type = oneOf(body.type, "section", ["mcq", "theory"] as const);
  const shared = {
    subject: text(body.subject, "Subject or course", 80),
    ...(body.level ? { level: oneOf(body.level, "class", LEVELS) } : {}),
    type,
    difficulty: oneOf(body.difficulty, "difficulty", ["simple", "average", "challenging"] as const),
    topic: text(body.topic, "Topic", 80),
    prompt: text(body.prompt, "Question", 1000),
    working: text(body.working, "Working or mark scheme", 5000, { optional: true }),
    active: flag(body.active, "Available in practice"),
  };
  if (type === "theory") return { ...shared, marks: integer(body.marks, "Marks", 1, 100) };
  if (!Array.isArray(body.options) || body.options.length !== 4) throw badRequest("Give exactly four options.");
  return {
    ...shared,
    options: body.options.map((option) => text(option, "Each option", 300)),
    correctIndex: integer(body.correctIndex, "Correct option", 0, 3),
  };
}
