"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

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

/** True while the visitor is reading downward, so fixed controls can step aside. Scrolling up brings them back. */
export function useScrollingDown() {
  const [down, setDown] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      if (y < 80) setDown(false);
      else if (Math.abs(y - last) > 6) setDown(y > last);
      else return;
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return down;
}
