import { collections } from "@/lib/server/collections";
import { verifySecret } from "@/lib/server/crypto";
import { HttpError, readBody, route, text } from "@/lib/server/http";
import { startSession } from "@/lib/server/session";
import { clearThrottle, throttle } from "@/lib/server/throttle";

export const POST = route(async (request) => {
  const body = await readBody(request);
  const email = text(body.email, "Email", 200).toLowerCase();
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  const c = await collections();
  const key = `staff:${email}`;
  await throttle(c, key, 10, 15);
  const staff = await c.staff.findOne({ email, status: "active" });
  if (!(await verifySecret(password, staff?.passwordHash)) || !staff) {
    throw new HttpError(401, "The email or password is incorrect.");
  }
  if (!(await c.organizations.findOne({ id: staff.orgId, status: "active" }))) {
    throw new HttpError(403, "This account is paused. Contact MathsMock to turn it back on.");
  }
  await clearThrottle(c, key);
  await c.staff.updateOne({ id: staff.id }, { $set: { lastSeenAt: new Date().toISOString() } });
  await startSession(c, "staff", staff);
  return Response.json({ ok: true });
});
