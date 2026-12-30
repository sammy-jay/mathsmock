import { timingSafeEqual } from "node:crypto";

import { remindOwners } from "@/lib/server/billing";
import { collections } from "@/lib/server/collections";
import { cronSecret } from "@/lib/server/config";
import { runBackup } from "@/lib/server/daily";
import { HttpError, route } from "@/lib/server/http";
import { report } from "@/lib/server/report";

export const maxDuration = 300;

function isAllowed(header: string | null): boolean {
  const expected = Buffer.from(`Bearer ${cronSecret()}`);
  const received = Buffer.from(header ?? "");
  return Boolean(cronSecret()) && received.length === expected.length && timingSafeEqual(received, expected);
}

/** The once-a-day jobs, started by a scheduler that knows CRON_SECRET. */
export const GET = route(async (request) => {
  if (!isAllowed(request.headers.get("authorization"))) throw new HttpError(401, "Not allowed.");
  const c = await collections();
  // A backup that fails must not stop the reminders, or the other way round.
  const [backup, reminders] = await Promise.all([
    runBackup(c).catch((error: unknown) => { report(error, "backup"); return null; }),
    remindOwners(c).catch((error: unknown) => { report(error, "reminders"); return 0; }),
  ]);
  return Response.json({ backup: backup ? (backup.ok ? "done" : "failed") : "off", documents: backup?.documents ?? 0, reminders }, { status: backup && !backup.ok ? 500 : 200 });
});
