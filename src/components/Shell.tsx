"use client";

import { LogOut, Menu, Search, type LucideIcon } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

import { Avatar, Brand, Dialog } from "@/components/ui";

export type ShellItem<T extends string> = {
  id: T;
  label: string;
  icon: LucideIcon;
  /** Starts a new group in the menu, under this heading. */
  group?: string;
  badge?: number;
  /** Shows the badge as something happening, not something waiting. */
  live?: boolean;
};

/** The frame around a dashboard: a menu at the side, or a bar along the bottom of a phone. */
export default function Shell<T extends string>({ children, current, dock, home, items, onSearch, onSelect, onSignOut, person, place, role, searchLabel }: {
  children: ReactNode;
  current: T;
  /** The four pages with a place in the phone's bottom bar. */
  dock: readonly T[];
  home: string;
  items: ShellItem<T>[];
  onSearch: () => void;
  onSelect: (id: T) => void;
  onSignOut: () => void;
  person?: string;
  /** The school, centre or family. */
  place?: string;
  role?: string;
  searchLabel: string;
}) {
  const [menu, setMenu] = useState(false);
  const docked = dock.flatMap((id) => items.find((item) => item.id === id) ?? []);
  const elsewhere = items.filter((item) => !dock.includes(item.id));

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        // A form in an open dialog would lose what has been typed.
        if (!document.querySelector("dialog[open]")) onSearch();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onSearch]);

  const link = (item: ShellItem<T>) => (
    <button aria-current={current === item.id ? "page" : undefined} className="shell-link" key={item.id} onClick={() => { setMenu(false); onSelect(item.id); }} type="button">
      <item.icon aria-hidden="true" size={20} /><span>{item.label}</span><Badge item={item} />
    </button>
  );
  const signOut = <button className="shell-link" onClick={onSignOut} type="button"><LogOut aria-hidden="true" size={20} /><span>Sign out</span></button>;

  return (
    <div className="shell">
      <aside className="shell-side">
        <Brand href={home} />
        {place && <p className="shell-org">{place}</p>}
        <nav aria-label="Dashboard" className="shell-nav">
          {items.map((item) => <div key={item.id}>{item.group && <h2>{item.group}</h2>}{link(item)}</div>)}
        </nav>
        <div className="shell-foot">{signOut}</div>
      </aside>
      <main className="shell-main">
        <div className="shell-top">
          <Brand href={home} />
          <button aria-label={searchLabel} className="shell-search" onClick={onSearch} type="button"><Search aria-hidden="true" size={19} /><span>{searchLabel}</span><kbd>Ctrl K</kbd></button>
          {person && <div className="shell-me person"><Avatar name={person} /><span><strong>{person}</strong><small>{role}</small></span></div>}
        </div>
        {children}
      </main>
      <nav aria-label="Main pages" className="shell-dock">
        {docked.map((item) => (
          <button aria-current={current === item.id ? "page" : undefined} key={item.id} onClick={() => onSelect(item.id)} type="button">
            <item.icon aria-hidden="true" size={21} />{item.label}<Badge item={item} />
          </button>
        ))}
        <button aria-current={elsewhere.some((item) => item.id === current) ? "true" : undefined} onClick={() => setMenu(true)} type="button">
          <Menu aria-hidden="true" size={21} />More{elsewhere.some((item) => item.badge) && <span className="count"><span className="sr-only">Something new</span></span>}
        </button>
      </nav>
      <AnimatePresence>{menu && (
        <Dialog description={person} onClose={() => setMenu(false)} title={place ?? "Menu"}>
          <nav aria-label="All pages" className="menu-list">{items.map((item) => link(item))}{signOut}</nav>
        </Dialog>
      )}</AnimatePresence>
    </div>
  );
}

function Badge<T extends string>({ item }: { item: ShellItem<T> }) {
  if (!item.badge) return null;
  return <span className={`count num ${item.live ? "count-live" : ""}`}>{item.badge}</span>;
}
