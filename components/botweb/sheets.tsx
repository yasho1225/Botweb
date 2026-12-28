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
    const sheets = [...el.querySelectorAll<HTMLElement>("[data-sheet]")].map((s) => ({ s, frames: [...(s.dataset.frames ? s.querySelectorAll<HTMLElement>("img") : [])], shown: 0, woken: false }));
    let frame = 0;
    const draw = () => {
      frame = 0;
      const h = innerHeight;
      for (const o of sheets) {
        const r = o.s.getBoundingClientRect();
        if (r.top > h || r.bottom < 0) continue;
        // On a phone the whole screen is shown at once, so what happens in it is over by the time all of it can be seen.
        const phone = innerWidth <= 600 && innerWidth / h <= 0.95;
        const p = reduced ? 1 : phone ? clamp((h * 0.95 - r.top) / (h * 0.85)) : clamp((h * 0.45 - r.top) / (h * 0.72));
        if (phone) o.s.style.setProperty("--q", reduced ? "0" : clamp((h * 0.08 - r.top) / h).toFixed(4));
        o.s.style.setProperty("--p", p.toFixed(4));
        if (r.top < h && !o.woken) { o.woken = true; o.s.querySelectorAll("img").forEach((q) => { q.loading = "eager"; }); }
        const n = Math.round(clamp((p - 0.05) / 0.8) * (o.frames.length - 1));
        if (o.frames.length && n !== o.shown) { delete o.frames[o.shown].dataset.now; o.frames[n].dataset.now = ""; o.shown = n; }
      }
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
    // Someone who comes here with the keyboard is taken to the end of the drive, where the links can be seen.
    const arrive = () => { const b = lamp!.closest<HTMLElement>(".board")!, r = b.getBoundingClientRect(); if (r.top > -innerHeight * 1.35 || r.bottom < innerHeight) window.scrollTo({ top: r.top + scrollY + innerHeight * 1.45, behavior: "instant" }); };
    lamp?.addEventListener("focusin", arrive);
    draw();
    // Once the page has settled the pictures are fetched ahead, so jumping into the middle never finds an empty frame.
    const ahead = window.setTimeout(() => el.querySelectorAll("img").forEach((q) => { q.loading = "eager"; }), 3500);
    window.addEventListener("scroll", ask, { passive: true }); window.addEventListener("resize", ask);
    return () => { clearTimeout(ahead); lamp?.removeEventListener("focusin", arrive); cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, [reduced]);
  return <div ref={root} className="sheets">{children}</div>;
}
