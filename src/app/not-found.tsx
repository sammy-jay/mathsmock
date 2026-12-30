import type { Metadata } from "next";
import Link from "next/link";

import { Brand } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found · MathsMock" };

export default function NotFound() {
  return (
    <main className="broken">
      <Brand />
      <h1>There’s no page here</h1>
      <p>The address may have been typed wrongly, or the page may have moved. Sign in below to get back to your exams.</p>
      <div className="button-row"><Link className="btn btn-primary" href="/student">Student sign-in</Link><Link className="btn btn-outline" href="/staff/login">Teacher sign-in</Link><Link className="btn btn-outline" href="/">Go to the home page</Link></div>
    </main>
  );
}
