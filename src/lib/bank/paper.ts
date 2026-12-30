import type { Difficulty, Level, Question } from "@/lib/types";

const DIFFICULTY: Record<string, Difficulty> = { s: "simple", a: "average", c: "challenging" };

/** The same number for the same text, every time and on every machine. */
export function hash(text: string): number {
  let value = 2166136261;
  for (const character of text) value = Math.imul(value ^ (character.codePointAt(0) ?? 0), 16777619) >>> 0;
  return (value ^ (value >>> 15)) >>> 0;
}

/** Puts the right answer in a place that depends only on the question's id, so that no letter is favoured. */
export function placed(id: string, answer: string, wrong: string[]): Pick<Question, "options" | "correctIndex"> {
  const correctIndex = hash(id) % (wrong.length + 1);
  return { options: [...wrong.slice(0, correctIndex), answer, ...wrong.slice(correctIndex)], correctIndex };
}

/** How ids name a class: J1 for JSS1, S3 for SS3. */
export const levelCode = (level: Level): string => `${level[0]}${level.at(-1)}`;

/**
 * Reads questions written one to a line, under a "# Topic" heading:
 *
 *   01 a | the question | the right answer | wrong | wrong | wrong | the working
 *   T01 a 5 | the question | the mark scheme
 *
 * The letter is the difficulty (simple, average, challenging) and the 5 is the
 * marks. ¶ starts a new line. A question's number makes its id, which past
 * exams refer to, so a number is never changed or used again. New questions
 * take the next number, wherever they go.
 */
export function papers(subject: string, prefix: string, byLevel: Partial<Record<Level, string>>): Question[] {
  return (Object.entries(byLevel) as [Level, string][]).flatMap(([level, paper]) => {
    let topic = "";
    return paper.split("\n").flatMap((line): Question[] => {
      if (!line.trim()) return [];
      if (line.startsWith("# ")) {
        topic = line.slice(2).trim();
        return [];
      }
      const [head, prompt, ...rest] = line.split("|").map((part) => part.trim().replaceAll("¶", "\n"));
      const [number, letter, marks] = head.split(" ");
      const difficulty = DIFFICULTY[letter];
      const isTheory = number.startsWith("T");
      if (!topic || !difficulty || rest.length !== (isTheory ? 1 : 5) || isTheory !== Boolean(marks)) {
        throw new Error(`${subject}, ${level}: can’t read “${line.slice(0, 80)}”`);
      }
      const shared = { id: `${prefix}-${levelCode(level)}-${number}`, subject, level, topic, difficulty, prompt, active: true };
      if (isTheory) return [{ ...shared, type: "theory", marks: Number(marks), working: rest[0] }];
      const [answer, first, second, third, working] = rest;
      return [{ ...shared, type: "mcq", ...placed(shared.id, answer, [first, second, third]), working }];
    });
  });
}

export type Worked = {
  prompt: string;
  answer: string;
  /** Likely mistakes, best first. The first three that differ from the answer and each other are used. */
  wrong: string[];
  working: string;
};

/**
 * One kind of calculation with many sets of numbers, so that a student can do
 * it again without having seen it. The place of a set in the list makes the
 * question's id: add new sets at the end and never take one out.
 */
export function vary<T extends unknown[]>(
  subject: string, prefix: string, level: Level, code: string, topic: string, difficulty: Difficulty, sets: T[], write: (...set: T) => Worked,
): Question[] {
  return sets.map((set, index) => {
    const id = `${prefix}-${levelCode(level)}-${code}${FAMILY}${index + 1}`;
    const { answer, prompt, working, wrong } = write(...set);
    const others = [...new Set(wrong)].filter((option) => option !== answer).slice(0, 3);
    if (others.length < 3) throw new Error(`${id} needs three wrong answers that differ from ${answer}`);
    return { id, subject, level, topic, difficulty, prompt, type: "mcq", ...placed(id, answer, others), working, active: true };
  });
}

/** Comes before the set number in the id of a question made by vary(). */
const FAMILY = ".";
