import { SUBJECTS } from "@/lib/subjects";
import type { Level, Question } from "@/lib/types";

/** The class that usually meets each topic of the first questions, which were written before questions had classes. */
const TAUGHT_IN: Record<string, Partial<Record<Level, string[]>>> = {
  [SUBJECTS.mathematics]: {
    SS1: ["Indices", "Logarithms", "Fractions & Decimals", "Number Bases", "Percentages", "Ratio & Proportion", "Modular Arithmetic", "Sets", "Types of Numbers", "Mensuration"],
    SS2: ["Equations and Inequalities", "Geometry", "Trigonometry", "Probability", "Statistics"],
    SS3: ["Compound Interest", "Investment"],
  },
  [SUBJECTS.english]: {
    SS1: ["Synonyms", "Antonyms", "Tenses", "Oral English"],
    SS2: ["Concord", "Prepositions and Phrasal Verbs", "Idioms", "Question Tags and Reported Speech", "Letter Writing"],
    SS3: ["Figures of Speech", "Comprehension", "Summary", "Grammar in Use", "Essay Writing"],
  },
  [SUBJECTS.physics]: {
    SS1: ["Introduction to Physical Quantities", "Scalars and Vectors", "Measurement of Physical Quantities", "Dimensional Analysis", "Motion and Types of Motion", "Uniformly Accelerated Motion and Equations of Motion", "Motion Graphs", "Friction and Viscosity", "Density and Relative Density", "Work, Energy and Power"],
    SS2: ["Heat Energy", "Waves", "Current Electricity"],
    SS3: ["Revision"],
  },
  [SUBJECTS.chemistry]: {
    SS1: ["Separation Techniques", "Atomic Structure", "Chemical Bonding", "Stoichiometry and the Mole", "States of Matter and Gas Laws"],
    SS2: ["Periodic Table", "Acids, Bases and Salts", "Oxidation and Reduction", "Electrolysis", "Rates of Reaction and Energy"],
    SS3: ["Organic Chemistry"],
  },
  [SUBJECTS.biology]: {
    SS1: ["Cell Structure", "Classification of Living Things", "Nutrition in Plants", "Ecology"],
    SS2: ["Nutrition in Animals", "Transport", "Respiration and Gas Exchange", "Excretion and Homeostasis", "Support, Movement and Coordination", "Health and Disease"],
    SS3: ["Reproduction", "Genetics and Evolution"],
  },
  [SUBJECTS.furtherMathematics]: {
    SS1: ["Indices and Logarithms", "Sets", "Sequences and Series"],
    SS2: ["Algebraic Identities", "Quadratic Equations"],
  },
};

export function withLevels(questions: Question[]): Question[] {
  return questions.map((question) => {
    const years = Object.entries(TAUGHT_IN[question.subject ?? ""] ?? {}) as [Level, string[]][];
    const level = years.find(([, topics]) => topics.includes(question.topic))?.[0];
    if (!level) throw new Error(`${question.id}: no class for the topic “${question.topic}”`);
    return { ...question, level };
  });
}
