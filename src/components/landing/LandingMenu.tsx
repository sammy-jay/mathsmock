"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

/** The landing page's links on a screen too narrow to lay them out. The browser closes it on Escape or a tap outside. */
export default function LandingMenu({ sections }: { sections: { href: string; label: string }[] }) {
  const ref = useRef<HTMLElement>(null);
  const close = () => ref.current?.hidePopover();
  return (
    <div className="landing-menu">
      <button aria-label="Menu" className="btn-icon" popoverTarget="landing-menu" type="button"><Menu aria-hidden="true" size={24} /></button>
      <nav aria-label="Menu" id="landing-menu" popover="auto" ref={ref}>
        <button aria-label="Close menu" className="btn-icon" onClick={close} type="button"><X aria-hidden="true" size={24} /></button>
        {sections.map(({ href, label }) => <a href={href} key={href} onClick={close}>{label}</a>)}
        <div>
          <Link className="btn btn-yellow" href="/start">Get MathsMock</Link>
          <Link className="btn btn-ghost" href="/student">Student sign-in</Link>
          <Link className="btn btn-ghost" href="/staff/login">Teacher sign-in</Link>
        </div>
      </nav>
    </div>
  );
}
