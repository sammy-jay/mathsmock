"use client";

import type { LucideIcon } from "lucide-react";
import { useState } from "react";

import { Avatar, Dialog } from "@/components/ui";

export type FinderItem = {
  key: string;
  title: string;
  detail: string;
  /** Left out for people, who show their initials. */
  icon?: LucideIcon;
  /** More words that should find this. */
  words?: string;
  onOpen: () => void;
};

const SHOWN = 8;

/** Search across a dashboard. The first few items double as shortcuts before anything is typed. */
export default function Finder({ items, label, onClose }: { items: (search: string) => FinderItem[]; label: string; onClose: () => void }) {
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState(0);
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = items(search.trim())
    .filter((item) => {
      const text = `${item.title} ${item.detail} ${item.words ?? ""}`.toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .slice(0, SHOWN);
  const active = Math.min(picked, found.length - 1);
  const open = (item: FinderItem) => { onClose(); item.onOpen(); };

  return (
    <Dialog onClose={onClose} title={label}>
      <div className="finder">
        <input
          aria-activedescendant={found[active] ? `find-${active}` : undefined}
          aria-controls="find-list"
          aria-expanded="true"
          aria-label={label}
          autoComplete="off"
          autoFocus
          className="input"
          onChange={(event) => { setSearch(event.target.value); setPicked(0); }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") { event.preventDefault(); setPicked(Math.min(active + 1, found.length - 1)); }
            if (event.key === "ArrowUp") { event.preventDefault(); setPicked(Math.max(active - 1, 0)); }
            if (event.key === "Enter" && found[active]) { event.preventDefault(); open(found[active]); }
          }}
          placeholder="Start typing"
          role="combobox"
          value={search}
        />
        <ul aria-label="Matches" className="finder-list" id="find-list" role="listbox">
          {found.map((item, index) => (
            <li aria-selected={index === active} id={`find-${index}`} key={item.key} onClick={() => open(item)} onMouseMove={() => setPicked(index)} role="option">
              {item.icon ? <item.icon aria-hidden="true" size={21} /> : <Avatar name={item.title} />}
              <span className="row-main"><strong>{item.title}</strong><small>{item.detail}</small></span>
            </li>
          ))}
        </ul>
        {!found.length && <p className="finder-none" role="status">Nothing matches “{search.trim()}”.</p>}
      </div>
    </Dialog>
  );
}
