"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { usePace } from "./pace";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * A stride travels through the wordmark. Each letter swells as it passes and its
 * neighbors give up exactly that much width, so the line always fills its lane.
 */
export function Wordmark() {
  const root = useRef<HTMLHeadingElement>(null);
  const { live } = usePace();
  useEffect(() => {
    const el = root.current!;
    const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-row]")).map((r) => Array.from(r.children) as HTMLElement[]);
    // Glyph widths are linear in the wdth axis, so two measurements give every position without layout reads.
    let met: { lo: number; hi: number }[][] = [], wide = 0;
    const measure = () => {
      rows.forEach((row) => row.forEach((s) => { s.style.cssText = ""; }));
      rows.forEach((row) => row[0].parentElement!.removeAttribute("data-live"));
      wide = el.offsetWidth || innerWidth;
      const at = (w: number) => rows.map((row) => { row.forEach((s) => { s.style.fontVariationSettings = `"wdth" ${w}`; }); return row.map((s) => s.getBoundingClientRect().width); });
      const lo = at(50), hi = at(150);
      met = rows.map((row, r) => row.map((_, i) => ({ lo: lo[r][i], hi: hi[r][i] })));
      rows.forEach((row) => row[0].parentElement!.setAttribute("data-live", ""));
    };
    measure();
    void document.fonts.ready.then(measure);
    const ro = new ResizeObserver(() => { if (Math.abs((rows[0][0].parentElement!.offsetWidth || wide) - wide) > 1) measure(); });
    ro.observe(document.documentElement);
    let raf = 0, t = 0, then = performance.now(), y = window.scrollY, vel = 0, near = true;
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; });
    io.observe(el);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const dy = window.scrollY - y;
      y = window.scrollY;
      if (!near) return;
      vel += ((live.current.moving ? Math.max(-1, Math.min(1, dy / 45)) : 0) - vel) * 0.12;
      if (live.current.moving) t += dt * (330 / live.current.pace) * 0.42;
      const amp = live.current.moving ? 0.5 + Math.abs(vel) * 0.7 : 0;
      rows.forEach((row, r) => {
        const base = parseFloat(getComputedStyle(row[0].parentElement!).getPropertyValue("--w"));
        const raw = row.map((_, i) => 1 + amp * Math.sin((t - r * 0.12 - i / row.length) * Math.PI * 2));
        const sum = raw.reduce((a, b) => a + b, 0) / row.length;
        const ws = raw.map((x) => Math.max(50, Math.min(150, (base * x) / sum)));
        const adv = ws.map((w, i) => met[r][i].lo + ((met[r][i].hi - met[r][i].lo) * (w - 50)) / 100);
        const pad = wide * 0.01, gap = (wide - pad * 2 - adv.reduce((a, b) => a + b, 0)) / (row.length - 1);
        let x = pad;
        row.forEach((s, i) => { s.style.fontVariationSettings = `"wdth" ${ws[i].toFixed(1)}`; s.style.transform = `translateX(${x.toFixed(1)}px)`; x += adv[i] + gap; });
      });
      el.style.transform = `skewX(${(-vel * 9).toFixed(2)}deg)`;
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [live]);
  return (
    <h1 ref={root} className="mark" aria-label="Outpace">
      <span data-row aria-hidden className="mark-a">{"OUT".split("").map((c, i) => <span key={i}>{c}</span>)}</span>
      <span data-row aria-hidden className="mark-b">{"PACE".split("").map((c, i) => <span key={i}>{c}</span>)}</span>
    </h1>
  );
}

export function OutHero() {
  const root = useRef<HTMLElement>(null);
  const gait = useRef<HTMLDivElement>(null);
  const { live } = usePace();
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".oh-in", { xPercent: -130, rotate: -28, duration: 0.75, ease: "power4.out", delay: 0.15 });
      gsap.to(".oh-fly", { xPercent: 125, yPercent: -26, rotate: 16, ease: "power2.in", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 15%", scrub: 0.3 } });
    });
    // One footfall is about 0.35 s at an easy pace and a little quicker when you push.
    let a = 0;
    const step = (_: number, dms: number) => {
      const { moving, pace } = live.current;
      if (!moving || !gait.current) return;
      a += (Math.min(50, dms) / 1000) * (330 / pace) ** 0.4 * 4.4;
      gait.current.style.transform = `translateY(${(-Math.abs(Math.sin(a)) * 3.4).toFixed(2)}%) rotate(${(Math.sin(a * 2) * 1.5).toFixed(2)}deg)`;
    };
    gsap.ticker.add(step);
    return () => { gsap.ticker.remove(step); mm.revert(); };
  }, { scope: root });
  return (
    <section ref={root} className="oh">
      <Wordmark />
      <div className="oh-fly"><div className="oh-in"><div ref={gait}><Image src="/outpace/racer-hero.webp" alt="An orange running shoe with a sculpted white and lilac sole, tilted as if mid-stride." width={1400} height={1027} priority sizes="(max-width: 800px) 120vw, 70vw" /></div></div></div>
      <p className="oh-line">Go before<br />you’re ready.</p>
    </section>
  );
}
