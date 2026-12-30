import { randomUUID } from "node:crypto";

import type { Collections } from "@/lib/server/collections";
import { badRequest, email, integer, text } from "@/lib/server/http";
import type { BankAccount, Business, Plan, PlatformSettings } from "@/lib/types";

const NO_BUSINESS: Business = { name: "", email: "", phone: "", address: "" };
const NO_BANK: BankAccount = { bank: "", accountName: "", accountNumber: "" };
const MAX_PLANS = 12;

export async function platformSettings(c: Collections): Promise<PlatformSettings> {
  const stored = await c.platform.findOne({ id: "settings" }, { projection: { _id: 0 } });
  return { business: { ...NO_BUSINESS, ...stored?.business }, bank: { ...NO_BANK, ...stored?.bank }, plans: stored?.plans ?? [] };
}

const part = (value: unknown): Record<string, unknown> => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw badRequest("These settings are invalid.");
  return value as Record<string, unknown>;
};

export function readBusiness(value: unknown): Business {
  const body = part(value);
  return {
    name: text(body.name, "Business name", 120, { optional: true }),
    email: body.email ? email(body.email) : "",
    phone: text(body.phone, "Phone number", 40, { optional: true }),
    address: text(body.address, "Address", 300, { optional: true }),
  };
}

export function readBank(value: unknown): BankAccount {
  const body = part(value);
  const bank = {
    bank: text(body.bank, "Bank", 80, { optional: true }),
    accountName: text(body.accountName, "Account name", 120, { optional: true }),
    accountNumber: text(body.accountNumber, "Account number", 20, { optional: true }).replace(/\s/g, ""),
  };
  // Half a set of details would send a customer's money nowhere.
  if (Object.values(bank).some(Boolean) && !Object.values(bank).every(Boolean)) throw badRequest("Give the bank, account name and account number, or leave all three empty.");
  if (bank.accountNumber && !/^\d{10}$/.test(bank.accountNumber)) throw badRequest("The account number must have 10 digits.");
  return bank;
}

export function readPlans(value: unknown): Plan[] {
  if (!Array.isArray(value) || value.length > MAX_PLANS) throw badRequest(`Set up to ${MAX_PLANS} plans.`);
  const plans = value.map((item): Plan => {
    const plan = part(item);
    return {
      id: typeof plan.id === "string" && /^[\w-]{1,60}$/.test(plan.id) ? plan.id : randomUUID(),
      name: text(plan.name, "Plan name", 60),
      months: integer(plan.months, "Months", 1, 36),
      pricePerStudent: integer(plan.pricePerStudent, "Price for each student", 100, 100_000_000),
      minimumStudents: integer(plan.minimumStudents, "Fewest students", 1, 20_000),
    };
  });
  if (new Set(plans.map((plan) => plan.name.toLowerCase())).size !== plans.length) throw badRequest("Give each plan a different name.");
  return plans;
}
