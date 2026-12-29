"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** Keeps the open tab in the URL hash, so refresh and the back button work. */
export function useHashTab<T extends string>(tabs: readonly T[], fallback: T): [T, (tab: T) => void] {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const tab = tabs.find((item) => item === hash) ?? fallback;
  return [tab, (next) => {
    window.location.hash = next;
    window.scrollTo({ top: 0 });
  }];
}
