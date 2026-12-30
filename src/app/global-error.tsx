"use client";

import { useEffect } from "react";

import { reportError } from "@/lib/reportError";

/** Shown when even the layout has failed, so it can't count on any of the app's styles. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => reportError(error), [error]);
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: "18vh 24px", background: "#f4f5fb", color: "#12142b", font: "18px/1.6 system-ui, sans-serif" }}>
        <title>Something went wrong | MathsMock</title>
        <main style={{ maxWidth: 520, margin: "0 auto" }}>
          <h1 style={{ margin: "0 0 12px", fontSize: 34, lineHeight: 1.15 }}>MathsMock stopped working</h1>
          <p style={{ margin: "0 0 24px" }}>It’s our fault, not yours. Answers you’ve already given in an exam are saved.</p>
          <button onClick={retry} style={{ minHeight: 48, padding: "0 22px", border: 0, borderRadius: 12, background: "#2540f0", color: "#fff", font: "inherit", fontWeight: 600, cursor: "pointer" }} type="button">Try again</button>
        </main>
      </body>
    </html>
  );
}
