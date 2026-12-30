import { vary, type Worked } from "@/lib/bank/paper";
import type { Difficulty, Level } from "@/lib/types";

/** Writes kinds of calculation for one subject. See vary(). */
export const calculations = (subject: string, prefix: string) =>
  <T extends unknown[] | []>(level: Level, code: string, topic: string, difficulty: Difficulty, sets: T[], write: (...set: T) => Worked) =>
    vary<T>(subject, prefix, level, code, topic, difficulty, sets, write);

/** 1234.5 → "1,234.5", with a true minus sign and at most the given decimal places. */
export const num = (value: number, places = 2): string => {
  const rounded = Math.round((Math.abs(value) + 1e-9) * 10 ** places) / 10 ** places;
  const [whole, part] = String(rounded).split(".");
  return `${value < 0 && rounded ? "−" : ""}${whole.replace(/\B(?=(\d{3})+$)/g, ",")}${part ? `.${part}` : ""}`;
};

/** Kobo take two places: ₦1.40, not ₦1.4. */
export const naira = (value: number): string => {
  const amount = num(Math.abs(value));
  return `${value < 0 ? "−" : ""}₦${/\.\d$/.test(amount) ? `${amount}0` : amount}`;
};

/** Shows numbers the same way, as in wrong answers that share a unit. */
export const all = (values: number[], unit = ""): string[] => values.map((value) => num(value) + unit);
export const allNaira = (values: number[]): string[] => values.map(naira);

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);

/** A fraction in its lowest terms, or a whole number if it is one. */
export const frac = (top: number, bottom: number): string => {
  const shared = gcd(top, bottom) * Math.sign(bottom);
  return bottom / shared === 1 ? num(top / shared) : `${num(top / shared)}/${bottom / shared}`;
};

const swap = (value: number, digits: string, minus: string): string =>
  (value < 0 ? minus : "") + [...String(Math.abs(value))].map((digit) => [...digits][Number(digit)]).join("");
/** 12 → "¹²" */
export const up = (value: number): string => swap(value, "⁰¹²³⁴⁵⁶⁷⁸⁹", "⁻");
/** 12 → "₁₂" */
export const down = (value: number): string => swap(value, "₀₁₂₃₄₅₆₇₈₉", "₋");

/** A number to add on the end of an expression: 3 → " + 3", −3 → " − 3", 0 → "". */
export const plus = (value: number, after = ""): string =>
  value ? ` ${value < 0 ? "−" : "+"} ${after && Math.abs(value) === 1 ? "" : num(Math.abs(value))}${after}` : "";
/** A number in front of a letter: 1 → "x", −1 → "−x", 3 → "3x". */
export const times = (value: number, letter: string): string =>
  `${value === 1 ? "" : value === -1 ? "−" : num(value)}${letter}`;

export const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);
export const ordered = (values: number[]): number[] => [...values].sort((a, b) => a - b);
