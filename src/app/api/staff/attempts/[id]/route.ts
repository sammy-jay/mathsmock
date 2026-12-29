import { findAttempt } from "@/lib/server/attempts";
import { route } from "@/lib/server/http";
import { requireStaff } from "@/lib/server/session";

/** One attempt in full, with the questions and answers. */
export const GET = route(async (_request, params: { params: Promise<{ id: string }> }) =>
  Response.json({ attempt: await findAttempt(await requireStaff(), (await params.params).id) }));
