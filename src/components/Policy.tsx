import Link from "next/link";
import { connection } from "next/server";
import { type ReactNode, Suspense } from "react";

import { Brand } from "@/components/ui";
import { backupKeepDays } from "@/lib/server/config";
import { collections } from "@/lib/server/collections";
import { platformSettings } from "@/lib/server/platform";

export type PolicySection = { id: string; title: string; body: ReactNode };

/** A long legal page: a contents list beside plain sections. */
export default function Policy({ intro, sections, title, updated }: { intro: ReactNode; sections: PolicySection[]; title: string; updated: string }) {
  const contents = <ol>{sections.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol>;
  return (
    <div className="policy">
      <header className="policy-bar"><Brand /><nav aria-label="Policies"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav></header>
      <main>
        <header><h1>{title}</h1><p className="hint">Last changed on {updated}</p>{intro}</header>
        <nav aria-label="On this page">{contents}</nav>
        <details className="policy-contents"><summary>On this page</summary>{contents}</details>
        <div className="policy-body">
          {sections.map((section) => <section id={section.id} key={section.id}><h2>{section.title}</h2>{section.body}</section>)}
        </div>
      </main>
    </div>
  );
}

const Fallback = () => <p>Write to us through the <Link className="link" href="/start">request form</Link>. Say that it’s about privacy or your account.</p>;

/** Who runs MathsMock, from the admin settings. */
async function Details() {
  await connection();
  const business = await collections().then(platformSettings).then((settings) => settings.business, () => null);
  if (!business?.email && !business?.phone) return <Fallback />;
  return (
    <address>
      {business.name && <strong>{business.name}</strong>}
      {business.address && <span>{business.address}</span>}
      {business.email && <a className="link" href={`mailto:${business.email}`}>{business.email}</a>}
      {business.phone && <a className="link" href={`tel:${business.phone.replace(/[^\d+]/g, "")}`}>{business.phone}</a>}
    </address>
  );
}
export const Contact = () => <Suspense fallback={<Fallback />}><Details /></Suspense>;

async function Days() {
  await connection();
  return `${backupKeepDays()} days`;
}
export const BackupDays = () => <Suspense fallback="a set number of days"><Days /></Suspense>;
