"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { faintest, tonight } from "./astro";
import { Sky, type View } from "./sky";

gsap.registerPlugin(ScrollTrigger);
const places = [["Main Street", 0.92], ["The edge of town", 0.4], ["Up at the quarry", 0]] as const;

export function Hero() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), title = useRef<HTMLHeadingElement>(null);
  const [level, setLevel] = useState(0.86);
  const [n, setN] = useState<{ seen: number; all: number; three: number[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const want = useRef(0.86), paint = useRef<() => void>(() => {}), touched = useRef(false);
  const reduced = useReduced();

  useEffect(() => {
    let sky: Sky, raf = 0, on = true, dead = false, now = want.current, p = 0, t0 = 0;
    const time = tonight();
    try { sky = new Sky(canvas.current!); } catch { queueMicrotask(() => setFailed(true)); return; }
    const size = () => { const b = canvas.current!.getBoundingClientRect(); sky.resize(b.width, b.height); wake(); };
    const frame = (t: number) => {
      raf = 0;
      if (dead) return;
      const goal = want.current;
      now += (goal - now) * (reduced ? 1 : 0.13);
      if (Math.abs(goal - now) < 0.001) now = goal;
      const tilt = Math.min(1, p / 0.45), open = Math.min(1, Math.max(0, (p - 0.34) / 0.3));
      const e = tilt * tilt * (3 - 2 * tilt);
      const narrow = innerWidth < innerHeight;
      const v: View = { time, az: 158, alt: 23 + e * 22, fov: narrow ? 88 : 72, level: now * (1 - e * 0.75), town: 1 };
      if (open > 0) {
        const o = open * open * (3 - 2 * open);
        const base = v.level;
        const a = (1 / 3) * o, b = 1 - (1 / 3) * o;
        // The middle stays where the slider left it and becomes the edge of town; the two others open from the sides.
        sky.draw({ ...v, level: places[0][1] }, faintest(places[0][1]), t / 1000, [0, a]);
        const mid = base + (places[1][1] - base) * o;
        sky.draw({ ...v, level: mid }, faintest(mid), t / 1000, [a, b]);
        sky.draw({ ...v, level: 0 }, faintest(0), t / 1000, [b, 1]);
      } else sky.draw(v, faintest(v.level), t / 1000);
      if (title.current) title.current.style.fontVariationSettings = `"wght" ${Math.round(100 + 800 * now)}`;
      if (t - t0 > 90) { t0 = t; const c = sky.count(time, faintest(now)); setN((o) => (o && o.seen === c.seen ? o : { ...c, three: places.map(([, l]) => sky.count(time, faintest(l)).seen) })); }
      if (on && !reduced) raf = requestAnimationFrame(frame);
      else if (now !== goal) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
    paint.current = wake;
    const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) wake(); });
    seen.observe(canvas.current!);
    addEventListener("resize", size);
    size();
    sky.load("/dimmer/stars.bin").then(() => { t0 = 0; wake(); });
    const st = reduced ? null : ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onUpdate: (s) => { p = s.progress; root.current!.style.setProperty("--p", String(p)); wake(); } });
    // Shows what the switch does before anyone has to ask: a slow dip and back.
    const hint = reduced ? 0 : window.setTimeout(() => {
      const o = { v: want.current };
      gsap.timeline({ onUpdate: () => { if (!touched.current) { want.current = o.v; setLevel(o.v); } } }).to(o, { v: 0.12, duration: 2.6, ease: "power2.inOut" }).to(o, { v: 0.62, duration: 1.8, ease: "power2.inOut" }, "+=0.5");
    }, 900);
    return () => { dead = true; clearTimeout(hint); cancelAnimationFrame(raf); removeEventListener("resize", size); seen.disconnect(); st?.kill(); };
  }, [reduced]);

  const set = (v: number) => { touched.current = true; want.current = v; setLevel(v); paint.current(); };

  return (
    <section ref={root} className="d-hero">
      <div className="d-stage" data-flat={failed || undefined}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="d-words">
          <h1 ref={title}>Turn the town down</h1>
          <p className="d-count" aria-live="off">{n ? <><b>{n.seen.toLocaleString("en-US")}</b> of the {n.all.toLocaleString("en-US")} stars above you tonight are getting through.</> : <><b>5,044</b> stars are bright enough to see on their own.</>}</p>
        </div>
        <div className="d-switch" style={{ "--v": level } as React.CSSProperties}>
          <label htmlFor="dimmer">Town lights</label>
          <input id="dimmer" type="range" min={0} max={1} step={0.01} value={level} onChange={(e) => set(+e.target.value)} aria-valuetext={`${Math.round(level * 100)} percent on${n ? `, ${n.seen} stars visible` : ""}`} />
          <output htmlFor="dimmer">{Math.round(level * 100)}%</output>
        </div>
        <h2 className="d-same">One sky, three addresses</h2>
        <ol className="d-three">
          {places.map(([name], i) => <li key={name}><b>{n ? n.three[i].toLocaleString("en-US") : ""}</b><span>stars from</span> {name}</li>)}
        </ol>
      </div>
    </section>
  );
}
