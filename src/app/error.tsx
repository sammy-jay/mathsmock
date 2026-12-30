"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Brand } from "@/components/ui";
import { reportError } from "@/lib/reportError";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => reportError(error), [error]);
  return (
    <main className="broken">
      <Brand />
      <h1>This page stopped working</h1>
      <p>It’s our fault, not yours. Answers you’ve already given in an exam are saved, and you can carry on from where you were.</p>
      <div className="button-row"><button className="btn btn-primary" onClick={retry} type="button">Try again</button><Link className="btn btn-outline" href="/">Go to the home page</Link></div>
    </main>
  );
}
