import { studentThrottle } from "@/lib/server/accounts";
import { collections } from "@/lib/server/collections";
import { verifySecret } from "@/lib/server/crypto";
import { HttpError, readBody, route, text } from "@/lib/server/http";
import { startSession } from "@/lib/server/session";
import { checkThrottle, clearThrottle, clientAddress, throttle } from "@/lib/server/throttle";

// A whole school shares one address, so this only stops guessing on a large scale.
const FAILURES_PER_ADDRESS = 200;

export const POST = route(async (request) => {
  const body = await readBody(request);
  // Forgive lower case, spaces and a missing hyphen: IDs are typed from paper.
  const typed = text(body.loginId, "Student ID", 40).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const loginId = `${typed.slice(0, 4)}-${typed.slice(4)}`;
  const pin = typeof body.pin === "string" ? body.pin.trim().slice(0, 20) : "";
  const c = await collections();
  const key = studentThrottle(loginId);
  const address = `student-address:${clientAddress(request)}`;
  await checkThrottle(c, address, FAILURES_PER_ADDRESS);
  await throttle(c, key, 8, 10);
  const student = await c.students.findOne({ loginId, status: "active" });
  if (!(await verifySecret(pin, student?.pinHash)) || !student) {
    await throttle(c, address, FAILURES_PER_ADDRESS, 10);
    throw new HttpError(401, "That student ID and PIN don’t match. Check your login slip, or ask your teacher for a new PIN.");
  }
  if (!(await c.organizations.findOne({ id: student.orgId, status: "active" }))) {
    throw new HttpError(403, "Your school’s account is paused. Ask your teacher about it.");
  }
  await clearThrottle(c, key);
  await c.students.updateOne({ id: student.id }, { $set: { lastSeenAt: new Date().toISOString() } });
  await startSession(c, "student", student);
  return Response.json({ ok: true });
});
