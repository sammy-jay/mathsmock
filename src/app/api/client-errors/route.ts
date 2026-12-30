import { collections } from "@/lib/server/collections";
import { readBody, route, text } from "@/lib/server/http";
import { report } from "@/lib/server/report";
import { clientAddress, throttle } from "@/lib/server/throttle";

/** A screen that broke says so here. */
export const POST = route(async (request) => {
  const body = await readBody(request);
  const error = new Error(text(String(body.message ?? "").slice(0, 500), "Message", 500));
  error.stack = String(body.stack ?? "").slice(0, 4000);
  await throttle(await collections(), `client-errors:${clientAddress(request)}`, 20, 60);
  report(error, text(String(body.path ?? "").slice(0, 200), "Page", 200, { optional: true }) || "unknown page", "browser");
  return Response.json({ ok: true });
});
