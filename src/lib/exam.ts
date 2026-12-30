import { subjectOf, typeOf } from "@/lib/subjects";
import type { Attempt, AttemptAnswer, AttemptSummary, BankItem, Question, QuestionSnapshot } from "@/lib/types";

export type QuestionMix = "Mixed" | "New first" | "Weak topics" | "Retry mistakes";
export type TopicScore = { topic: string; earned: number; total: number; percent: number | null };

export const LETTERS = ["A", "B", "C", "D"];

type Scored = Pick<Attempt, "score" | "total" | "markingStatus" | "heldUntil">;

/** Score as a whole percentage, or null while it is unmarked or held back. */
export function percentOf(attempt: Scored): number | null {
  if (attempt.markingStatus === "pending" || attempt.heldUntil || !attempt.total) return null;
  return Math.round((attempt.score / attempt.total) * 100);
}

export function averageOf(attempts: Scored[]): number | null {
  const scores = attempts.map(percentOf).filter((score) => score !== null);
  if (!scores.length) return null;
  return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
}

export type Band = "strong" | "building" | "weak";

export function bandOf(percent: number): Band {
  if (percent >= 75) return "strong";
  return percent < 50 ? "weak" : "building";
}

export const BAND_LABEL: Record<Band, string> = {
  strong: "Strong",
  building: "Building",
  weak: "Needs practice",
};

export function formatClock(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const plural = (count: number, word: string, many = `${word}s`): string =>
  `${count.toLocaleString("en-GB")} ${count === 1 ? word : many}`;

/** The question as the student saw it. */
export function questionFor(
  attempt: Attempt,
  questionId: string,
): QuestionSnapshot | undefined {
  return attempt.questionSnapshots?.find((question) => question.id === questionId);
}

export function isAnswered(answer: Pick<AttemptAnswer, "selectedIndex" | "response">): boolean {
  return answer.selectedIndex !== null || Boolean(answer.response?.trim());
}

/** Marks earned for one answer, or null when they are not known yet. */
export function marksFor(
  answer: AttemptAnswer,
  question: QuestionSnapshot,
): { earned: number; total: number } | null {
  if (typeOf(question) === "theory") {
    if (answer.awardedMarks === undefined) return null;
    return { earned: answer.awardedMarks, total: question.marks ?? 1 };
  }
  if (answer.correct !== undefined) return { earned: answer.correct ? 1 : 0, total: 1 };
  if (question.correctIndex === undefined) return null;
  return { earned: answer.selectedIndex === question.correctIndex ? 1 : 0, total: 1 };
}

export function topicScores(attempts: (Attempt | AttemptSummary)[], topics?: string[]): TopicScore[] {
  const totals = new Map<string, { earned: number; total: number }>(
    topics?.map((topic) => [topic, { earned: 0, total: 0 }]),
  );
  for (const mark of attempts.flatMap((attempt) => attempt.topicMarks ?? [])) {
    const current = totals.get(mark.topic) ?? { earned: 0, total: 0 };
    totals.set(mark.topic, { earned: current.earned + mark.earned, total: current.total + mark.total });
  }
  return [...totals].map(([topic, { earned, total }]) => ({
    topic,
    earned,
    total,
    percent: total ? Math.round((earned / total) * 100) : null,
  }));
}

export const seenIn = (attempts: Pick<Attempt, "answers">[]): Set<string> =>
  new Set(attempts.flatMap((attempt) => attempt.answers.map((answer) => answer.questionId)));

/** The questions an exam can draw from once the student's choices are applied. */
export function buildPool(options: {
  attempts: Attempt[];
  bank: BankItem[];
  mix: QuestionMix;
  subject: string;
  topics: string[];
  type: "mcq" | "theory";
}): BankItem[] {
  const { attempts, bank, mix, subject, topics, type } = options;
  const pool = bank.filter(
    (question) =>
      subjectOf(question) === subject &&
      typeOf(question) === type &&
      topics.includes(question.topic),
  );

  if (mix === "New first") {
    const seen = seenIn(attempts);
    return pool.filter((question) => !seen.has(question.id));
  }
  if (mix === "Retry mistakes") {
    const poolIds = new Set(pool.map((question) => question.id));
    const latest = attempts.find((attempt) =>
      attempt.subject === subject && attempt.answers.some((answer) => {
        const question = questionFor(attempt, answer.questionId);
        return question !== undefined && typeOf(question) === type;
      }),
    );
    const missed = new Set(
      latest?.answers
        .filter((answer) => {
          const question = questionFor(latest, answer.questionId);
          const marks = question && marksFor(answer, question);
          return poolIds.has(answer.questionId) && marks && marks.earned < marks.total;
        })
        .map((answer) => answer.questionId),
    );
    return pool.filter((question) => missed.has(question.id));
  }
  if (mix === "Weak topics") {
    const weak = new Set(
      topicScores(attempts.filter((attempt) => attempt.subject === subject))
        .filter((score) => score.percent !== null && score.percent < 75)
        .map((score) => score.topic),
    );
    const weakPool = pool.filter((question) => weak.has(question.topic));
    return weakPool.length ? weakPool : pool;
  }
  return pool;
}

/**
 * How many harder and simple questions an exam of `count` will hold. Simple
 * questions are capped at 10%, unless the pool has nothing else to offer.
 */
function split(pool: BankItem[], count: number): { harder: number; simple: number } {
  const simpleAvailable = pool.filter((question) => question.difficulty === "simple").length;
  const harderAvailable = pool.length - simpleAvailable;
  const wanted = Math.min(count, pool.length);
  if (!harderAvailable) return { harder: 0, simple: wanted };
  const simple = Math.min(Math.floor(wanted * 0.1), simpleAvailable);
  return { harder: Math.min(wanted - simple, harderAvailable), simple };
}

export function drawSize(pool: BankItem[], count: number): number {
  const { harder, simple } = split(pool, count);
  return harder + simple;
}

export function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

/**
 * Picks at random, taking questions that haven't been seen first and only one
 * of each kind of calculation until every kind has been used. The part of an
 * id before a dot names the kind.
 */
export function pick<T extends Pick<Question, "id">>(questions: T[], count: number, seen: Set<string> = new Set()): T[] {
  const kinds = new Set<string>();
  const [fresh, repeats]: [T[], T[]] = [[], []];
  const mixed = shuffle(questions);
  for (const question of [...mixed.filter(({ id }) => !seen.has(id)), ...mixed.filter(({ id }) => seen.has(id))]) {
    const kind = question.id.split(".")[0];
    if (kinds.has(kind) || seen.has(question.id)) repeats.push(question);
    else fresh.push(question);
    kinds.add(kind);
  }
  return [...fresh, ...repeats].slice(0, count);
}

export function drawQuestions(pool: BankItem[], count: number, seen?: Set<string>): BankItem[] {
  const { harder, simple } = split(pool, count);
  const isSimple = (question: BankItem) => question.difficulty === "simple";
  return shuffle([
    ...pick(pool.filter((question) => !isSimple(question)), harder, seen),
    ...pick(pool.filter(isSimple), simple, seen),
  ]);
}
