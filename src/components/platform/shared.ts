import { billingState } from "@/lib/billing";
import type { OrganizationKind, OrganizationSummary, SignInLink } from "@/lib/types";

export type PlatformTab = "overview" | "requests" | "accounts" | "teachers" | "parents" | "students" | "billing" | "settings";
export type PeopleKind = "teachers" | "parents" | "students";
export type KindFilter = OrganizationKind | "any";

/** Runs a change, then reloads. Throws what went wrong, so that forms can show it. */
export type Change = <T>(action: () => Promise<T>, done?: string) => Promise<T>;

export type LinkOffer = SignInLink & { person: string; email: string; organization: string; fresh: boolean };

const DAY_MS = 86_400_000;
const QUIET_MS = 30 * DAY_MS;
const RENEWAL_DAYS = 30;
const NEARLY_FULL = 0.9;

export type AccountState = "Active" | "Paused" | "Ended" | "Waiting for the owner" | "Quiet";
export const ACCOUNT_STATES: AccountState[] = ["Active", "Waiting for the owner", "Quiet", "Ended", "Paused"];
export const STATE_TAG: Record<AccountState, string> = { Active: "tag-strong", Paused: "tag-weak", Ended: "tag-weak", Quiet: "", "Waiting for the owner": "tag-building" };

export const KIND_PLURAL: Record<OrganizationKind, string> = { school: "Schools", centre: "Tutorial centres", family: "Families" };

export function stateOf(account: OrganizationSummary, now: number): AccountState {
  if (account.status === "suspended") return "Paused";
  if (["grace", "ended"].includes(billingState(account, now))) return "Ended";
  if (!account.owners.some((owner) => owner.status === "active")) return "Waiting for the owner";
  return now - new Date(account.lastActiveAt ?? account.createdAt).getTime() > QUIET_MS ? "Quiet" : "Active";
}

export const isNearlyFull = ({ students, studentLimit }: OrganizationSummary) => students >= studentLimit * NEARLY_FULL;

/** Accounts whose paid time runs out in the next month, soonest first. */
export function renewalsOf(accounts: OrganizationSummary[], now: number): (OrganizationSummary & { paidUntil: string })[] {
  return accounts
    .flatMap((account) => account.status === "active" && account.paidUntil ? [{ ...account, paidUntil: account.paidUntil }] : [])
    .filter(({ paidUntil }) => {
      const left = new Date(paidUntil).getTime() - now;
      return left > 0 && left < RENEWAL_DAYS * DAY_MS;
    })
    .sort((first, second) => first.paidUntil.localeCompare(second.paidUntil));
}

/** A day, with the year once it is no longer this one. */
export function formatDay(value: string): string {
  const date = new Date(value);
  const thisYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", ...(thisYear ? {} : { year: "numeric" }) });
}
