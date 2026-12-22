"use client";

import { useSyncExternalStore } from "react";

/** Subscribes to a media query. Returns false on the server. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const REDUCED = "(prefers-reduced-motion: reduce)";
export const useReduced = () => useMedia(REDUCED);
