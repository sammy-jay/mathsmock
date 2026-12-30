import { alertAddress, backupStorage, cronSecret, mailReady, paystackReady } from "@/lib/server/config";
import { badRequest, readBody, route } from "@/lib/server/http";
import { platformSettings, readBank, readBusiness, readPlans } from "@/lib/server/platform";
import { requirePlatformOwner } from "@/lib/server/session";
import type { BackupRecord, ErrorReport, PlatformSettings, PlatformStatus } from "@/lib/types";

export const GET = route(async () => {
  const c = await requirePlatformOwner();
  const [settings, lastBackup, errors] = await Promise.all([
    platformSettings(c),
    c.backups.find().project<BackupRecord>({ _id: 0, files: 0 }).sort({ startedAt: -1 }).limit(1).next(),
    c.errors.find().project<ErrorReport>({ _id: 0 }).sort({ lastAt: -1 }).limit(30).toArray(),
  ]);
  const status: PlatformStatus = {
    settings, lastBackup, errors,
    email: mailReady(),
    payments: paystackReady(),
    backups: Boolean(backupStorage()),
    alerts: Boolean(alertAddress()) && mailReady(),
    schedule: Boolean(cronSecret()),
  };
  return Response.json(status);
});

export const PATCH = route(async (request) => {
  const c = await requirePlatformOwner();
  const body = await readBody(request);
  const change: Partial<PlatformSettings> = {};
  if (body.business !== undefined) change.business = readBusiness(body.business);
  if (body.bank !== undefined) change.bank = readBank(body.bank);
  if (body.plans !== undefined) change.plans = readPlans(body.plans);
  if (!Object.keys(change).length) throw badRequest("There is nothing to change.");
  await c.platform.updateOne({ id: "settings" }, { $set: change }, { upsert: true });
  return Response.json({ ok: true });
});
