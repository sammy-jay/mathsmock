import { route } from "@/lib/server/http";
import { requirePlatformOwner } from "@/lib/server/session";

/** Clears the list, so that anything new stands out. */
export const DELETE = route(async () => {
  const c = await requirePlatformOwner();
  await c.errors.deleteMany({});
  return Response.json({ ok: true });
});
