import type { Question, QuestionType } from "@/lib/types";

// Kept apart from questions.ts so that browser code can use subject names and
// topics without pulling the seeded answers into the client bundle.

/** Every built-in subject, in the order lists show them. Names follow NERDC's list of approved subjects. */
export const SUBJECTS = {
  mathematics: "Mathematics",
  english: "English Language",
  intermediateScience: "Intermediate Science",
  physics: "Physics",
  chemistry: "Chemistry",
  biology: "Biology",
  furtherMathematics: "Further Mathematics",
  agriculture: "Agricultural Science",
  digital: "Digital Technologies",
  social: "Social and Citizenship Studies",
  citizenship: "Citizenship and Heritage Studies",
  history: "Nigerian History",
  government: "Government",
  geography: "Geography",
  economics: "Economics",
  business: "Business Studies",
  commerce: "Commerce",
  accounting: "Accounting",
  literature: "Literature in English",
  health: "Physical and Health Education",
  arts: "Cultural and Creative Arts",
  christian: "Christian Religious Studies",
  islamic: "Islamic Studies",
} as const;

/** What Mathematics was called before there were questions for every class. Exams from then still say it. */
const OLD_MATHEMATICS = "Mathematics — Paper 1";
export const subjectName = (subject: string): string => (subject === OLD_MATHEMATICS ? SUBJECTS.mathematics : subject);
export const withSubjectName = <T extends { subject?: string }>(record: T): T =>
  record.subject === OLD_MATHEMATICS ? { ...record, subject: SUBJECTS.mathematics } : record;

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
  "Equations and Inequalities",
  "Geometry",
  "Trigonometry",
  "Mensuration",
  "Statistics",
  "Probability",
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
  "Work, Energy and Power",
  "Heat Energy",
  "Waves",
  "Current Electricity",
  "Revision",
];

export const FURTHER_MATH_TOPICS = [
  "Algebraic Identities",
  "Indices and Logarithms",
  "Sets",
  "Sequences and Series",
  "Quadratic Equations",
];

const ENGLISH_TOPICS = [
  "Synonyms",
  "Antonyms",
  "Concord",
  "Tenses",
  "Prepositions and Phrasal Verbs",
  "Idioms",
  "Question Tags and Reported Speech",
  "Figures of Speech",
  "Oral English",
  "Comprehension",
  "Summary",
  "Grammar in Use",
  "Letter Writing",
  "Essay Writing",
];

const CHEMISTRY_TOPICS = [
  "Separation Techniques",
  "Atomic Structure",
  "Periodic Table",
  "Chemical Bonding",
  "Stoichiometry and the Mole",
  "States of Matter and Gas Laws",
  "Acids, Bases and Salts",
  "Oxidation and Reduction",
  "Electrolysis",
  "Rates of Reaction and Energy",
  "Organic Chemistry",
];

const BIOLOGY_TOPICS = [
  "Cell Structure",
  "Classification of Living Things",
  "Nutrition in Plants",
  "Nutrition in Animals",
  "Transport",
  "Respiration and Gas Exchange",
  "Excretion and Homeostasis",
  "Support, Movement and Coordination",
  "Reproduction",
  "Genetics and Evolution",
  "Ecology",
  "Health and Disease",
];

/** Topics of the first questions, whose order in the bank isn't the order of the syllabus. */
const FIRST_TOPICS: Record<string, string[]> = {
  [SUBJECTS.mathematics]: TOPICS,
  [SUBJECTS.physics]: PHYSICS_TOPICS,
  [SUBJECTS.furtherMathematics]: FURTHER_MATH_TOPICS,
  [SUBJECTS.english]: ENGLISH_TOPICS,
  [SUBJECTS.chemistry]: CHEMISTRY_TOPICS,
  [SUBJECTS.biology]: BIOLOGY_TOPICS,
};
const BUILT_IN: string[] = Object.values(SUBJECTS);

type Listed = Pick<Question, "subject" | "topic" | "type">;

export const subjectOf = (question: Pick<Question, "subject">): string =>
  question.subject ?? SUBJECTS.mathematics;

export const typeOf = (question: Pick<Question, "type"> | undefined): QuestionType =>
  question?.type ?? "mcq";

/** Built-in subjects first, then any subject a teacher has added to the bank. */
export function subjectsIn(questions: Listed[]): string[] {
  const present = new Set(questions.map(subjectOf));
  const added = [...present].filter((subject) => !BUILT_IN.includes(subject)).sort();
  return [...BUILT_IN.filter((subject) => present.has(subject)), ...added];
}

/** Topics for a subject in the order the class meets them, followed by topics a teacher has added. */
export function topicsIn(questions: Listed[], subject: string, type?: QuestionType): string[] {
  // The bank lists built-in questions in the order of the syllabus, then the account's own.
  const present = new Set(
    questions
      .filter((question) => subjectOf(question) === subject && (!type || typeOf(question) === type))
      .map((question) => question.topic),
  );
  const first = (FIRST_TOPICS[subject] ?? []).filter((topic) => present.has(topic));
  return [...first, ...[...present].filter((topic) => !first.includes(topic))];
}
