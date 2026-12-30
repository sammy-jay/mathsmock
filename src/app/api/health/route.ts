import { connection } from "next/server";

import { getDatabase } from "@/lib/mongodb";

/** For an uptime monitor: 200 while the app can reach its database, 503 when it can't. */
export async function GET(): Promise<Response> {
  await connection();
  try {
    await (await getDatabase()).command({ ping: 1 }, { timeoutMS: 5000 });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Health check failed:", error);
    return Response.json({ ok: false }, { status: 503 });
  }
}
