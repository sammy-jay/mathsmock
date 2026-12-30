"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/**
 * Keeps the open tab in the URL hash, so refresh and the back button work.
 * One thing within a tab can be open too, as in #accounts/its-id.
 */
export function useHashTab<T extends string>(tabs: readonly T[], fallback: T): [T, (tab: T, item?: string) => void, string] {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const [name, item = ""] = hash.split("/");
  const tab = tabs.find((candidate) => candidate === name) ?? fallback;
  return [tab, (next, nextItem) => {
    window.location.hash = nextItem ? `${next}/${nextItem}` : next;
    window.scrollTo({ top: 0 });
  }, item];
}
