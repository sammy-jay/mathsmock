import { cookies } from "next/headers";

import { ADMIN_COOKIE, createAdminSession, hasAdminCredentials, validateAdminCredentials } from "@/lib/admin-auth";
import { collections } from "@/lib/server/collections";
import { HttpError, readBody, route } from "@/lib/server/http";
import { clearThrottle, clientAddress, throttle } from "@/lib/server/throttle";

export const POST = route(async (request) => {
  if (!hasAdminCredentials()) {
    throw new HttpError(503, "Sign-in is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD and AUTH_SECRET.");
  }
  const { username, password } = await readBody(request);
  const c = await collections();
  const key = `platform:${clientAddress(request)}`;
  await throttle(c, key, 10, 15);
  if (typeof username !== "string" || typeof password !== "string" || !validateAdminCredentials(username, password)) {
    throw new HttpError(401, "The username or password is incorrect.");
  }
  await clearThrottle(c, key);
  (await cookies()).set(ADMIN_COOKIE, createAdminSession(username), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return Response.json({ ok: true });
});
