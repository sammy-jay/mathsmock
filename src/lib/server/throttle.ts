import type { Collections } from "@/lib/server/collections";
import { HttpError } from "@/lib/server/http";

/** Refuses if `key` has already used up its limit, without counting this use. */
export async function checkThrottle(c: Collections, key: string, limit: number): Promise<void> {
  const counter = await c.throttles.findOne({ key, expiresAt: { $gt: new Date() } });
  if (counter && counter.count >= limit) refuse(counter.expiresAt);
}

function refuse(expiresAt: Date): never {
  const wait = Math.max(1, Math.ceil((expiresAt.getTime() - Date.now()) / 60_000));
  throw new HttpError(429, `Too many attempts. Try again in ${wait} ${wait === 1 ? "minute" : "minutes"}.`);
}

/** Counts one use of `key` and refuses once there have been `limit` in the window. */
export async function throttle(c: Collections, key: string, limit: number, minutes: number): Promise<void> {
  const now = new Date();
  // Mongo clears expired counters about once a minute, so clear this one now.
  await c.throttles.deleteOne({ key, expiresAt: { $lte: now } });
  const counter = await c.throttles.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now.getTime() + minutes * 60_000) } },
    { upsert: true, returnDocument: "after" },
  );
  if (counter && counter.count > limit) refuse(counter.expiresAt);
}

export const clearThrottle = (c: Collections, key: string) => c.throttles.deleteOne({ key });

export const clientAddress = (request: Request): string =>
  request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
