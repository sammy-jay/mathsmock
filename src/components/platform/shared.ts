import { billingState } from "@/lib/billing";
import type { OrganizationSummary, SignInLink } from "@/lib/types";

export type PlatformTab = "overview" | "accounts" | "teachers" | "students" | "billing" | "settings";

/** Runs a change, then reloads. Throws what went wrong, so that forms can show it. */
export type Change = <T>(action: () => Promise<T>, done?: string) => Promise<T>;

export type LinkOffer = SignInLink & { person: string; email: string; organization: string; fresh: boolean };

const QUIET_MS = 30 * 86_400_000;
const NEARLY_FULL = 0.9;

export type AccountState = "Active" | "Paused" | "Ended" | "Waiting for the owner" | "Quiet";
export const ACCOUNT_STATES: AccountState[] = ["Active", "Waiting for the owner", "Quiet", "Ended", "Paused"];

export function stateOf(account: OrganizationSummary, now: number): AccountState {
  if (account.status === "suspended") return "Paused";
  if (["grace", "ended"].includes(billingState(account, now))) return "Ended";
  if (!account.owners.some((owner) => owner.status === "active")) return "Waiting for the owner";
  return now - new Date(account.lastActiveAt ?? account.createdAt).getTime() > QUIET_MS ? "Quiet" : "Active";
}

export const isNearlyFull = ({ students, studentLimit }: OrganizationSummary) => students >= studentLimit * NEARLY_FULL;

/** A day, with the year once it is no longer this one. */
export function formatDay(value: string): string {
  const date = new Date(value);
  const thisYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", ...(thisYear ? {} : { year: "numeric" }) });
}
