import type { Instrumentation } from "next";

/** Pages that fail on the server. API routes report their own errors. */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { describe, record } = await import("@/lib/server/report");
  await record(describe(error, `${request.method} ${context.routePath}`));
};
