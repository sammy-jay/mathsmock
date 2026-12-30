import type { Difficulty, Question, QuestionImage } from "@/lib/types";

/** Short ways to write a subject's built-in questions. Ids are kept for ever, because past exams refer to them. */
export const write = (subject: string, prefix: string) => ({
  mcq: (
    number: number, topic: string, difficulty: Difficulty, prompt: string, options: string[], correctIndex: number, working: string, image?: QuestionImage,
  ): Question => ({
    id: `${prefix}-${String(number).padStart(3, "0")}`,
    subject, type: "mcq", topic, difficulty, prompt, options, correctIndex, working, active: true,
    ...(image ? { image } : {}),
  }),
  theory: (
    number: number, topic: string, difficulty: Difficulty, prompt: string, marks: number, working: string, image?: QuestionImage,
  ): Question => ({
    id: `${prefix}-T${String(number).padStart(3, "0")}`,
    subject, type: "theory", topic, difficulty, prompt, marks, working, active: true,
    ...(image ? { image } : {}),
  }),
});

/** A drawing from public/diagrams. The alt text says what is drawn without giving the answer away. */
export const diagram = (name: string, width: number, height: number, alt: string): QuestionImage => ({
  src: `/diagrams/${name}.svg`, width, height, alt,
});
