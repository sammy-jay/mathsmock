import { alertAddress, appUrl, mailReady } from "@/lib/server/config";
import { runBackup } from "@/lib/server/daily";
import { HttpError, oneOf, readBody, route } from "@/lib/server/http";
import { sendMail } from "@/lib/server/mail";
import { platformSettings } from "@/lib/server/platform";
import { requirePlatformOwner } from "@/lib/server/session";
import { throttle } from "@/lib/server/throttle";

export const maxDuration = 300;

/** Tries email or backups for real, so that a wrong key is found now and not on the day it is needed. */
export const POST = route(async (request) => {
  const c = await requirePlatformOwner();
  const what = oneOf((await readBody(request)).what, "test", ["email", "backup"] as const);
  await throttle(c, `test:${what}`, 10, 60);
  if (what === "backup") {
    const record = await runBackup(c);
    if (!record) throw new HttpError(409, "Backups are not set up. Add the BACKUP_S3 settings first.");
    if (!record.ok) throw new HttpError(502, `The backup failed. ${record.error ?? ""}`.trim());
    return Response.json({ documents: record.documents });
  }
  if (!mailReady()) throw new HttpError(409, "Email is not set up. Add RESEND_API_KEY, MAIL_FROM and APP_URL first.");
  const to = alertAddress() || (await platformSettings(c)).business.email;
  if (!to) throw new HttpError(409, "Add a business email below, or set ALERT_EMAIL, so that there is somewhere to send it.");
  if (!(await sendMail({ to, subject: "MathsMock can send email", lines: ["This is a test. Email from MathsMock is working."], action: { label: "Open admin", url: `${appUrl()}/platform` } }))) {
    throw new HttpError(502, "The email was refused. Check the API key, and that MAIL_FROM uses a domain you have verified with Resend.");
  }
  return Response.json({ to });
});
