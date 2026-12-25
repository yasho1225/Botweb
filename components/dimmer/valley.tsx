"use client";

import { useEffect, useRef } from "react";
import s from "./dimmer.module.css";

export function Valley() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const read = () => { const r = el.getBoundingClientRect(), h = window.innerHeight; el.style.setProperty("--t", String(Math.min(1, Math.max(0, (h - r.top) / h))));  el.style.setProperty("--u", String(Math.min(1, Math.max(0, -r.top / (r.height - h))))); };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);
  return (
    <section ref={ref} className={s.valley}>
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/dimmer/valley-1200.webp" srcSet="/dimmer/valley-1200.webp 1200w, /dimmer/valley-2400.webp 2400w" sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" alt="A village with a small lit church in a deep valley, and the Milky Way standing over it" loading="lazy" />
        <p>This was above Church Road the whole time. The week after the lamps were fixed, people brought chairs out.</p>
      </div>
    </section>
  );
}
