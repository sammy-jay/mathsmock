import type { Question, QuestionType } from "@/lib/types";

// Kept apart from questions.ts so that browser code can use subject names and
// topics without pulling the seeded answers into the client bundle.

export const SUBJECTS = {
  mathematics: "Mathematics — Paper 1",
  physics: "Physics",
  furtherMathematics: "Further Mathematics",
} as const;

export const TOPICS = [
  "Indices",
  "Logarithms",
  "Fractions & Decimals",
  "Number Bases",
  "Percentages",
  "Ratio & Proportion",
  "Modular Arithmetic",
  "Compound Interest",
  "Investment",
  "Sets",
  "Types of Numbers",
];

export const PHYSICS_TOPICS = [
  "Introduction to Physical Quantities",
  "Scalars and Vectors",
  "Measurement of Physical Quantities",
  "Dimensional Analysis",
  "Motion and Types of Motion",
  "Uniformly Accelerated Motion and Equations of Motion",
  "Motion Graphs",
  "Friction and Viscosity",
  "Density and Relative Density",
  "Revision",
];

export const FURTHER_MATH_TOPICS = [
  "Algebraic Identities",
  "Indices and Logarithms",
  "Sets",
  "Sequences and Series",
  "Quadratic Equations",
];

const BUILT_IN_TOPICS: Record<string, string[]> = {
  [SUBJECTS.mathematics]: TOPICS,
  [SUBJECTS.physics]: PHYSICS_TOPICS,
  [SUBJECTS.furtherMathematics]: FURTHER_MATH_TOPICS,
};

export const subjectOf = (question: Pick<Question, "subject">): string =>
  question.subject ?? SUBJECTS.mathematics;

export const typeOf = (question: Pick<Question, "type"> | undefined): QuestionType =>
  question?.type ?? "mcq";

/** Built-in subjects first, then any subject a teacher has added to the bank. */
export function subjectsIn(questions: Question[]): string[] {
  const present = new Set(questions.map(subjectOf));
  const builtIn = Object.values(SUBJECTS).filter((subject) => present.has(subject));
  const added = [...present].filter((subject) => !(subject in BUILT_IN_TOPICS)).sort();
  return [...builtIn, ...added];
}

/** Topics for a subject in syllabus order, followed by topics a teacher has added. */
export function topicsIn(questions: Question[], subject: string, type?: QuestionType): string[] {
  const present = new Set(
    questions
      .filter((question) => subjectOf(question) === subject && (!type || typeOf(question) === type))
      .map((question) => question.topic),
  );
  const syllabus = (BUILT_IN_TOPICS[subject] ?? []).filter((topic) => present.has(topic));
  return [...syllabus, ...[...present].filter((topic) => !syllabus.includes(topic)).sort()];
}
