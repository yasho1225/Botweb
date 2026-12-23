"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Magnet from React Bits (https://reactbits.dev, by David Haz), adapted.
 * Changes: moves the element directly instead of re-rendering, and only for a mouse without reduced motion.
 */
export function Magnet({ children, padding = 70, strength = 5 }: { children: ReactNode; padding?: number; strength?: number }) {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const outer = root.current!, inner = outer.firstElementChild as HTMLElement;
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const move = (e: PointerEvent) => {
      const b = outer.getBoundingClientRect();
      const x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2);
      const near = Math.abs(x) < b.width / 2 + padding && Math.abs(y) < b.height / 2 + padding;
      inner.style.transform = near ? `translate3d(${(x / strength).toFixed(1)}px, ${(y / strength).toFixed(1)}px, 0)` : "";
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [padding, strength]);
  return <span ref={root} className="magnet"><span>{children}</span></span>;
}
