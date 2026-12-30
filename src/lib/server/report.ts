import { createHash } from "node:crypto";

import { after } from "next/server";

import { collections } from "@/lib/server/collections";
import { alertAddress, appUrl, mailReady } from "@/lib/server/config";
import { sendMail } from "@/lib/server/mail";
import type { ErrorReport } from "@/lib/types";

/* Unexpected errors are kept, one record for each kind, and the platform's owner
   is emailed about them at most once an hour for each. */

const QUIET_MS = 60 * 60_000;
const ALERTS_AN_HOUR = 10;
const KEPT = 200;

type Details = Pick<ErrorReport, "message" | "where" | "source" | "stack">;

/** Email addresses, and passwords inside connection strings, have no place in an error log. */
const redact = (value: string) => value.replace(/[^\s"'<>(),;]+@[^\s"'<>(),;]+/g, "[removed]");

/** The same error happening to a different student is still the same error. */
const fingerprint = ({ message, source, where }: Details) =>
  createHash("sha256").update(`${source}|${where}|${message}`.replace(/[0-9a-f-]{16,}|\d+/gi, "#")).digest("hex").slice(0, 24);

/** Runs once the response has been sent, or straight away when there is no request. */
export function later(task: () => Promise<unknown>): void {
  const run = () => task().catch((error: unknown) => console.error("Background task failed:", error));
  try {
    after(run);
  } catch {
    void run();
  }
}

export function describe(error: unknown, where: string, source: ErrorReport["source"] = "server"): Details {
  const { message, stack = "" } = error instanceof Error ? error : { message: String(error) };
  return {
    message: redact(message).slice(0, 500) || "Unknown error",
    where: where.slice(0, 200),
    source,
    stack: redact(stack).slice(0, 4000),
  };
}

export function report(error: unknown, where: string, source?: ErrorReport["source"]): void {
  console.error(`Error in ${where}:`, error);
  later(() => record(describe(error, where, source)));
}

/** When an alert last went out, for while the database itself is what has failed. */
const alerted = new Map<string, number>();

export async function record(details: Details): Promise<void> {
  const id = fingerprint(details);
  const now = new Date();
  try {
    const { errors, throttles } = await collections();
    const at = now.toISOString();
    await errors.updateOne({ id }, { $set: { ...details, lastAt: at }, $setOnInsert: { firstAt: at }, $inc: { count: 1 } }, { upsert: true });
    if (!alertAddress() || !mailReady()) return void (await trim(errors));
    const claimed = await errors.updateOne(
      { id, $or: [{ alertedAt: { $exists: false } }, { alertedAt: { $lt: new Date(now.getTime() - QUIET_MS).toISOString() } }] },
      { $set: { alertedAt: at } },
    );
    if (!claimed.modifiedCount) return;
    // One fault can show up as many different errors, so there is a limit on them all.
    const sent = await throttles.findOneAndUpdate(
      { key: `alerts:${at.slice(0, 13)}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now.getTime() + QUIET_MS) } },
      { upsert: true, returnDocument: "after" },
    );
    if (sent && sent.count <= ALERTS_AN_HOUR) await alert(details);
    await trim(errors);
  } catch (failure) {
    console.error("Could not record an error:", failure);
    if (now.getTime() - (alerted.get("database") ?? 0) < QUIET_MS) return;
    alerted.set("database", now.getTime());
    await alert({ ...details, message: `${details.message} (The database could not be reached to record this.)` });
  }
}

async function trim(errors: Awaited<ReturnType<typeof collections>>["errors"]): Promise<void> {
  const oldest = await errors.find().sort({ lastAt: -1 }).skip(KEPT).limit(1).next();
  if (oldest) await errors.deleteMany({ lastAt: { $lte: oldest.lastAt } });
}

async function alert({ message, source, where }: Details): Promise<void> {
  const to = alertAddress();
  if (!to || !mailReady()) return;
  await sendMail({
    to,
    subject: `Error in MathsMock: ${message.slice(0, 80)}`,
    lines: [
      source === "browser" ? "Something went wrong on someone’s screen." : "Something went wrong on the server.",
      `Where: ${where}`,
      `Error: ${message}`,
      "You won’t be emailed about this one again for at least an hour. The admin settings page counts every repeat.",
    ],
    action: { label: "Open admin settings", url: `${appUrl()}/platform#settings` },
  });
}
