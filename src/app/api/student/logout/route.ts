import { collections } from "@/lib/server/collections";
import { route } from "@/lib/server/http";
import { endSession } from "@/lib/server/session";

export const POST = route(async () => {
  await endSession(await collections(), "student");
  return Response.json({ ok: true });
});
