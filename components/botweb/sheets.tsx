"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReduced } from "@/components/shared/use-media";

const clamp = (x: number) => Math.min(1, Math.max(0, x));

/**
 * The project sheets. Each one gets --p, from 0 when it starts to arrive to 1 when the next one takes over, and
 * shows what its website does with it: a road you follow, a lamp coming on, paint that lines up, color draining out.
 */
export function Sheets({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  useEffect(() => {
    const el = root.current!, lamp = document.querySelector<HTMLElement>("[data-lamp]");
    const sheets = [...el.querySelectorAll<HTMLElement>("[data-sheet]")].map((s) => ({ s, frames: [...(s.dataset.frames ? s.querySelectorAll<HTMLElement>("img") : [])], shown: 0 }));
    let frame = 0, held = false;
    const draw = () => {
      frame = 0;
      const h = innerHeight;
      for (const o of sheets) {
        const r = o.s.getBoundingClientRect();
        if (r.top > h || r.bottom < 0) continue;
        const p = reduced ? 1 : clamp((h * 0.4 - r.top) / (h * 1.15));
        o.s.style.setProperty("--p", p.toFixed(4));
        const n = Math.round(clamp((p - 0.04) / 0.46) * (o.frames.length - 1));
        if (o.frames.length && n !== o.shown) { delete o.frames[o.shown].dataset.now; o.frames[n].dataset.now = ""; o.shown = n; }
      }
      // After the first room the page itself runs on, the way it does on the real site.
      if (lamp) lamp.style.setProperty("--q", (reduced ? 0 : clamp((-lamp.closest(".board")!.getBoundingClientRect().top - h * 1.2) / (h * 0.5))).toFixed(4));
      // Until a hand takes the lamp, scrolling carries it across the room.
      if (lamp && !held) {
        const r = lamp.closest(".board")!.getBoundingClientRect(), p = clamp((-r.top - h) / (h * 0.4));
        lamp.style.setProperty("--x", `${28 + p * 44}%`); lamp.style.setProperty("--y", `${46 - Math.sin(p * 3.14) * 8}%`);
      }
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const carry = (e: PointerEvent) => {
      held = true;
      lamp!.style.setProperty("--x", `${(e.clientX / innerWidth) * 100}%`); lamp!.style.setProperty("--y", `${(e.clientY / innerHeight) * 100}%`);
    };
    const drop = () => { held = false; };
    // Someone who comes here with the keyboard is taken to the end of the drive, where the links can be seen.
    const arrive = () => { const b = lamp!.closest<HTMLElement>(".board")!, r = b.getBoundingClientRect(); if (r.top > -innerHeight || r.bottom < innerHeight) window.scrollTo({ top: r.top + scrollY + innerHeight * 1.15, behavior: "instant" }); };
    lamp?.addEventListener("focusin", arrive);
    draw();
    window.addEventListener("scroll", ask, { passive: true }); window.addEventListener("resize", ask);
    lamp?.addEventListener("pointermove", carry, { passive: true }); lamp?.addEventListener("pointerleave", drop);
    return () => { lamp?.removeEventListener("focusin", arrive); cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); lamp?.removeEventListener("pointermove", carry); lamp?.removeEventListener("pointerleave", drop); };
  }, [reduced]);
  return <div ref={root} className="sheets" data-cover>{children}</div>;
}
