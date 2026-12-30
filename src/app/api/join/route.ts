import { readPassword } from "@/lib/server/accounts";
import { collections } from "@/lib/server/collections";
import { hashSecret, hashToken } from "@/lib/server/crypto";
import { badRequest, HttpError, readBody, route, text } from "@/lib/server/http";
import { revokeSessions, startSession } from "@/lib/server/session";

/**
 * With only a token, says who the link is for. With a password as well, sets it,
 * uses the link up and signs the person in.
 */
export const POST = route(async (request) => {
  const body = await readBody(request);
  const tokenHash = hashToken(text(body.token, "Link", 200));
  const c = await collections();
  const expired = new HttpError(410, "This link has expired or has already been used. Ask for a new one.");
  const valid = { tokenHash, expiresAt: { $gt: new Date() } };
  const invite = await c.invites.findOne(valid);
  if (!invite) throw expired;
  const [staff, org] = await Promise.all([
    c.staff.findOne({ id: invite.staffId, status: { $ne: "removed" } }),
    c.organizations.findOne({ id: invite.orgId, status: "active" }),
  ]);
  if (!staff || !org) throw expired;
  if (body.password === undefined) {
    return Response.json({ name: staff.name, email: staff.email, organization: org.name, returning: staff.status === "active" });
  }

  const passwordHash = await hashSecret(readPassword(body.password));
  if (staff.status !== "active" && body.agreed !== true) throw badRequest("Agree to the terms to open your account.");
  if (!(await c.invites.findOneAndDelete(valid))) throw expired;
  const now = new Date().toISOString();
  await c.staff.updateOne({ id: staff.id }, { $set: { passwordHash, status: "active", lastSeenAt: now, ...(body.agreed === true ? { termsAcceptedAt: now } : {}) } });
  await revokeSessions(c, staff.id);
  await c.throttles.deleteOne({ key: `staff:${staff.email}` });
  await startSession(c, "staff", staff);
  return Response.json({ ok: true });
});
