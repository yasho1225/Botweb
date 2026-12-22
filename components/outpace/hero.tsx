"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { usePace } from "./pace";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const ROWS = ["OUT", "PACE"];

/** Advance of each letter in em at the narrow and wide ends of Anybody Black. Linear in between. */
const ADVANCE: Record<string, [number, number]> = { O: [0.3335, 1.095], U: [0.3375, 1.102], T: [0.2755, 1.034], P: [0.3375, 0.998], A: [0.345, 1.16], C: [0.3355, 1.049], E: [0.216, 0.927] };

/** Spreads a word across its container without touching layout, so nothing shifts while it runs. */
function positions(word: string, widths: number[]) {
  const adv = widths.map((w, i) => { const [lo, hi] = ADVANCE[word[i]]; return lo + ((hi - lo) * (w - 50)) / 100; });
  const sum = adv.reduce((a, b) => a + b, 0), last = word.length - 1;
  let before = 0;
  return adv.map((a, i) => { const x = `translateX(calc(${(1 + (98 * i) / last).toFixed(2)}cqw + ${(before - (sum * i) / last).toFixed(4)}em))`; before += a; return x; });
}

function Letters({ word, wide, tall }: { word: string; wide: number; tall: number }) {
  const at = (w: number) => positions(word, Array(word.length).fill(w));
  const a = at(wide), b = at(tall);
  return word.split("").map((c, i) => <span key={i} style={{ "--a": a[i], "--b": b[i] } as React.CSSProperties}>{c}</span>);
}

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
        const at = positions(ROWS[r], ws);
        row.forEach((s, i) => { s.style.fontVariationSettings = `"wdth" ${ws[i].toFixed(1)}`; s.style.transform = at[i]; });
      });
      el.style.transform = `skewX(${(-vel * 9).toFixed(2)}deg)`;
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [live]);
  return (
    <h1 ref={root} className="mark" aria-label="Outpace">
      <span data-row aria-hidden className="mark-a"><Letters word="OUT" wide={138} tall={88} /></span>
      <span data-row aria-hidden className="mark-b"><Letters word="PACE" wide={104} tall={62} /></span>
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
