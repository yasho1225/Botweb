"use client";

import { useEffect, useRef } from "react";
import s from "./long-tail.module.css";

/** The kite's line, let out down the whole page as it is read. */
export function Thread({ children }: { children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null), path = useRef<SVGPathElement>(null);
  useEffect(() => {
    const el = wrap.current!, p = path.current!;
    let len = 0, H = 0;
    const size = () => {
      const W = el.clientWidth; H = el.clientHeight;
      const marks = [...el.querySelectorAll<HTMLElement>("[data-pass]")].map((m) => { const r = m.getBoundingClientRect(), o = el.getBoundingClientRect(), [x, y] = m.dataset.pass!.split(" ").map(Number); return [r.left - o.left + r.width * x, r.top - o.top + r.height * y]; });
      const pts = [[W * 0.985, 0], ...marks];
      let d = `M${pts[0]}`;
      for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], m = (b[1] - a[1]) * 0.5; d += ` C${a[0]} ${a[1] + m}, ${b[0]} ${b[1] - m}, ${b}`; }
      p.ownerSVGElement!.setAttribute("viewBox", `0 0 ${W} ${H}`);
      p.setAttribute("d", d);
      len = p.getTotalLength(); p.style.strokeDasharray = `${len}`; read();
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const read = () => { const r = el.getBoundingClientRect(), k = still ? 1 : Math.min(1, Math.max(0, (window.innerHeight * 0.82 - r.top) / r.height)); p.style.strokeDashoffset = `${len * (1 - k)}`; };
    const ro = new ResizeObserver(size); ro.observe(el);
    window.addEventListener("scroll", read, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener("scroll", read); };
  }, []);
  return <div ref={wrap} className={s.thread}>{children}<svg aria-hidden><path ref={path} /></svg></div>;
}
