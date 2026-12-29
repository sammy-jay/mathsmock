import { readPassword } from "@/lib/server/accounts";
import { hashSecret, verifySecret } from "@/lib/server/crypto";
import { badRequest, readBody, route } from "@/lib/server/http";
import { requireStaff, revokeSessions, startSession } from "@/lib/server/session";
import { clearThrottle, throttle } from "@/lib/server/throttle";

export const POST = route(async (request) => {
  const { c, staff } = await requireStaff();
  const body = await readBody(request);
  const next = readPassword(body.next);
  const key = `password:${staff.id}`;
  await throttle(c, key, 10, 15);
  if (typeof body.current !== "string" || !(await verifySecret(body.current.slice(0, 200), staff.passwordHash))) {
    throw badRequest("Your current password is incorrect.");
  }
  await clearThrottle(c, key);
  await c.staff.updateOne({ id: staff.id }, { $set: { passwordHash: await hashSecret(next) } });
  // Signs out every other device, and keeps this one.
  await revokeSessions(c, staff.id);
  await startSession(c, "staff", staff);
  return Response.json({ ok: true });
});
