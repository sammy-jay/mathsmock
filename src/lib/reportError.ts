/** Tells the server that a screen broke. It must never throw, because it runs while something else already has. */
export function reportError(error: unknown): void {
  // An error with a digest happened on the server, which has reported it already.
  if (typeof error === "object" && error !== null && "digest" in error) return;
  const { message, stack } = error instanceof Error ? error : { message: String(error), stack: "" };
  void fetch("/api/client-errors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, stack, path: window.location.pathname }),
    keepalive: true,
  }).catch(() => undefined);
}
