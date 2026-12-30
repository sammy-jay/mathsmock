import type { Organization, Plan } from "@/lib/types";

const DAY_MS = 86_400_000;
/** How long an account keeps working after its end date. */
export const GRACE_DAYS = 7;
/** How far ahead an end date is worth mentioning. */
export const NOTICE_DAYS = 14;

export type BillingState = "open" | "paid" | "ending" | "grace" | "ended";

/** Where an account stands. "open" means that it has no end date. */
export function billingState({ paidUntil }: Pick<Organization, "paidUntil">, now: number): BillingState {
  if (!paidUntil) return "open";
  const left = new Date(paidUntil).getTime() - now;
  if (left > NOTICE_DAYS * DAY_MS) return "paid";
  if (left > 0) return "ending";
  return left > -GRACE_DAYS * DAY_MS ? "grace" : "ended";
}

/** The last day of grace. */
export const graceEnds = (paidUntil: string): string => new Date(new Date(paidUntil).getTime() + GRACE_DAYS * DAY_MS).toISOString();

export function addMonths(from: Date, months: number): Date {
  const result = new Date(from);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  // A month after 31 January is the last day of February, not early March.
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(from.getUTCDate(), lastDay));
  return result;
}

export const planPrice = (plan: Pick<Plan, "pricePerStudent" | "minimumStudents">, students: number): number =>
  plan.pricePerStudent * Math.max(students, plan.minimumStudents);

/** ₦12,500, with kobo only when there are any. */
export const formatNaira = (kobo: number): string =>
  `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: kobo % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;

export const monthsLabel = (months: number): string => (months === 12 ? "1 year" : months === 1 ? "1 month" : `${months} months`);
