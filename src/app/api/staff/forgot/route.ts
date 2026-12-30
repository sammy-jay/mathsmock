import { createInvite, createResetLink } from "@/lib/server/accounts";
import { collections } from "@/lib/server/collections";
import { appUrl, mailReady } from "@/lib/server/config";
import { email, HttpError, readBody, route } from "@/lib/server/http";
import { sendMail } from "@/lib/server/mail";
import { later } from "@/lib/server/report";
import { clientAddress, throttle } from "@/lib/server/throttle";

/** Emails a link for setting a new password. The answer is the same whether or not the address has an account. */
export const POST = route(async (request) => {
  if (!mailReady()) throw new HttpError(503, "Links can’t be emailed yet. Ask your account owner for a new sign-in link, or contact MathsMock if you are the owner.");
  const address = email((await readBody(request)).email);
  const c = await collections();
  await throttle(c, `forgot:${clientAddress(request)}`, 20, 60);
  await throttle(c, `forgot:${address}`, 3, 60);
  // Done after replying, so that the time taken doesn't give the answer away either.
  later(async () => {
    const staff = await c.staff.findOne({ email: address, status: { $ne: "removed" } });
    const org = staff && await c.organizations.findOne({ id: staff.orgId, status: "active" });
    if (!staff || !org) return;
    const isNew = staff.status === "invited";
    const token = isNew ? await createInvite(c, staff) : await createResetLink(c, staff);
    await sendMail({
      to: staff.email,
      subject: isNew ? "Open your MathsMock account" : "Set a new MathsMock password",
      lines: [
        `Hello ${staff.name},`,
        isNew
          ? `Someone asked for a sign-in link for this address. You haven’t set a password for ${org.name} yet, and you can do that here.`
          : `Someone asked to set a new password for your account at ${org.name}. The link works once and lasts 1 hour.`,
        "If that wasn’t you, you can ignore this email. Nothing has changed.",
      ],
      action: { label: isNew ? "Set your password" : "Set a new password", url: `${appUrl()}/join#${token}` },
    });
  });
  return Response.json({ ok: true });
});
