import type { ClassGroup, Level, Question } from "@/lib/types";

/** The six years of secondary school, in order. */
export const LEVELS: Level[] = ["JSS1", "JSS2", "JSS3", "SS1", "SS2", "SS3"];

/** One class, or a whole half of the school when revising for BECE or WAEC. */
export type Scope = Level | "JSS" | "SS";
export const SCOPES: { id: Scope; label: string }[] = [
  { id: "JSS1", label: "JSS1" },
  { id: "JSS2", label: "JSS2" },
  { id: "JSS3", label: "JSS3" },
  { id: "JSS", label: "All junior (BECE)" },
  { id: "SS1", label: "SS1" },
  { id: "SS2", label: "SS2" },
  { id: "SS3", label: "SS3" },
  { id: "SS", label: "All senior (WAEC, NECO)" },
];

/** Whether a question suits a class. One that names no class suits them all. */
export const inScope = ({ level }: Pick<Question, "level">, scope: Scope): boolean =>
  !level || level.startsWith(scope);

const NUMERALS: Record<string, number> = { I: 1, II: 2, III: 3 };

/** Works out the year from a class name such as "SS3 Science", "JSS 1 Gold" or "Basic 8". */
export function guessLevel(name: string): Level | undefined {
  const [, half, numeral] = /(?<![a-z])(js{1,2}|s{2,3})[\s.-]*(iii|ii|i|[123])(?![a-z\d])/i.exec(name.replace(/([123])(?=[a-z])/i, "$1 ")) ?? [];
  if (half) return `${/^j/i.test(half) ? "JSS" : "SS"}${NUMERALS[numeral.toUpperCase()] ?? Number(numeral)}` as Level;
  const [, , year] = /(?<![a-z])(basic|grade|year)[\s.-]*(7|8|9|10|11|12)(?!\d)/i.exec(name) ?? [];
  return year ? LEVELS[Number(year) - 7] : undefined;
}

/** The year a class is in. Null was chosen for a class that mixes years. */
export const levelOf = (group: Pick<ClassGroup, "level" | "name">): Level | undefined =>
  group.level === undefined ? guessLevel(group.name) : group.level ?? undefined;
