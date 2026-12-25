"use client";

import { useEffect, useRef, useState } from "react";

/** The untransformed size of an element, and whether its fonts have arrived. */
export function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ w: 0, h: 0, fonts: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setBox((b) => (b.w === el.clientWidth && b.h === el.clientHeight ? b : { ...b, w: el.clientWidth, h: el.clientHeight }));
    const ro = new ResizeObserver(read);
    ro.observe(el);
    let on = true;
    document.fonts.ready.then(() => { if (on) setBox((b) => ({ ...b, fonts: b.fonts + 1 })); });
    return () => { on = false; ro.disconnect(); };
  }, []);
  return [ref, box] as const;
}

export type WorldProps = {
  /** The words made into the scene. */
  name: string;
  /** Whether it is the one being looked at. Everything holds still otherwise. */
  live: boolean;
  /** Goes up each time the scene should make its entrance again. */
  run?: number;
  reduced?: boolean;
};
