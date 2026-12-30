import Link from "next/link";
import type { ReactNode } from "react";

import SheetArt from "@/components/SheetArt";
import { Brand } from "@/components/ui";

/** The page around every sign-in and sign-up form. */
export default function Entry({ children, line, link, support }: { children: ReactNode; line: string; link?: { href: string; label: string }; support: string }) {
  return (
    <main className="entry">
      <aside className="entry-art">
        <SheetArt />
        <Brand />
        <div><h2>{line}</h2><p>{support}</p></div>
      </aside>
      <div className="entry-side">
        <header className="entry-bar"><Brand />{link && <Link className="link" href={link.href}>{link.label}</Link>}</header>
        {children}
        <footer className="entry-foot"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></footer>
      </div>
    </main>
  );
}
