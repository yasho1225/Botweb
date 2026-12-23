"use client";

import { useEffect, useRef, useState } from "react";
import { minute, type Minute, type Scene } from "./minute";

const art = "/form-field/minute";
const wide: Scene = { wide: 2400, high: 1500, focal: 2040, horizon: 990, ring: 35, person: [8.6, 48], sun: `${art}-sun.webp`, sky: `${art}-sky.webp`, mask: `${art}-mask.webp` };
const tall: Scene = { wide: 1200, high: 2200, focal: 1804, horizon: 1452, ring: 0, person: [-3.4, 36], sun: `${art}-sun-tall.webp`, sky: `${art}-sky-tall.webp`, mask: `${art}-mask-tall.webp` };

/** Where the sun is in the sky for a place on the slider. The path starts low on the left and goes through the building. */
const path = (t: number, g: ReturnType<Minute["goal"]>, w: number) => {
  const x = (t / 100) * w, low = g.horizon * 0.94;
  return [x, low - (low - g.y) * Math.pow(Math.max(0, x / g.x), 1.25)] as const;
};

/** A building that is finished when the sun is in the middle of it. The visitor moves the sun. */
export function Hero() {
  const root = useRef<HTMLElement>(null), title = useRef<HTMLHeadingElement>(null), api = useRef<Minute | null>(null), arriving = useRef(0);
  const [time, setTime] = useState(50), [done, setDone] = useState(false), [plain, setPlain] = useState(false);

  useEffect(() => {
    const el = root.current!, canvas = el.querySelector("canvas")!, narrow = matchMedia("(max-aspect-ratio: 1/1)"), quiet = matchMedia("(prefers-reduced-motion: reduce)");
    let away = false;
    const rest = () => cancelAnimationFrame(arriving.current);
    const start = () => {
      rest(); api.current?.stop(); delete canvas.dataset.on; canvas.style.visibility = "";
      const still = quiet.matches;
      const sun = minute(canvas, narrow.matches ? tall : wide, title.current!, still, () => {
        const g = api.current?.goal();
        return g ? (still ? [g.x, g.y] : path(9, g, el.clientWidth)) as [number, number] : [0, 0];
      }, () => {
        const it = api.current; if (!it) return;
        const g = it.goal(), w = el.clientWidth, home = (g.x / w) * 100;
        canvas.dataset.on = "";
        if (still) { it.aim(g.x, g.y, true); setTime(home); return; }
        // On arrival the sun goes up on its own, once, and stops where it belongs.
        it.aim(...path(9, g, w), true); setTime(9);
        const from = performance.now() + 500;
        const climb = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - from) / 3400)), e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, k = 9 + (home - 9) * e;
          if (!away) { it.aim(...path(k, g, w), true); setTime(k); }
          if (t < 1) arriving.current = requestAnimationFrame(climb);
        };
        arriving.current = requestAnimationFrame(climb);
      }, (d) => setDone(d > 0.5));
      api.current = sun; setPlain(!sun);
    };
    // Where it can't be drawn live, the picture of the right minute stands in and there is nothing to move.
    const lost = () => setPlain(true);
    canvas.addEventListener("webglcontextlost", lost);
    start();

    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect(), it = api.current;
      if (!it || (e.target as HTMLElement).closest("label, a, header") || (e.pointerType !== "mouse" && e.type === "pointermove" && !e.isPrimary)) return;
      rest(); it.aim(e.clientX - b.left, e.clientY - b.top); setTime(Math.min(100, Math.max(0, ((e.clientX - b.left) / b.width) * 100)));
    };
    const scroll = () => { const now = el.getBoundingClientRect().bottom < innerHeight * 0.62; if (now !== away) { away = now; api.current?.pause(now); } };
    el.addEventListener("pointermove", move, { passive: true }); el.addEventListener("pointerdown", move, { passive: true });
    addEventListener("scroll", scroll, { passive: true });
    narrow.addEventListener("change", start); quiet.addEventListener("change", start);
    const drop = () => { rest(); api.current?.stop(); api.current = null; };
    return () => {
      drop(); canvas.removeEventListener("webglcontextlost", lost); el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", move); removeEventListener("scroll", scroll);
      narrow.removeEventListener("change", start); quiet.removeEventListener("change", start);
    };
  }, []);

  const slide = (t: number) => {
    const it = api.current; cancelAnimationFrame(arriving.current); setTime(t);
    if (!it) return;
    const g = it.goal(), w = root.current!.clientWidth, home = (g.x / w) * 100;
    // The slider clicks into the right minute, so the keys can find it too.
    it.aim(...path(Math.abs(t - home) < 1.2 ? home : t, g, w));
  };

  return (
    <section className="minute" ref={root} aria-labelledby="minute-title" data-plain={plain || undefined}>
      <picture>
        <source media={plain ? "(max-aspect-ratio: 1/1)" : "(prefers-reduced-motion: reduce) and (max-aspect-ratio: 1/1)"} srcSet="/form-field/sheet-tall.webp" />
        <source media={plain ? "all" : "(prefers-reduced-motion: reduce)"} srcSet="/form-field/sheet.webp" />
        <source media="(max-aspect-ratio: 1/1)" srcSet={`${art}-first-tall.webp`} />
        {/* Served as the file we made, so the first picture never waits to be converted */}
        <img src={`${art}-first.webp`} alt="A colossal ring-shaped building of red concrete stands alone in a wide field at dusk. One person in a long coat stands in the grass in front of it." fetchPriority="high" />
      </picture>
      <canvas aria-hidden />
      <h1 id="minute-title" ref={title}><span>Finished for </span><span>one minute </span><span>a day.</span></h1>
      <div className="minute-foot">
        <p><strong>{done || plain ? "Finished. Look quickly." : "Not finished yet."}</strong> A building by a studio that doesn’t exist.</p>
        <label>
          <span>Move the sun</span>
          <input type="range" min={0} max={100} step={1} value={Math.round(time)} aria-valuetext={done ? "In the middle of the building. Finished." : `${Math.round(time)} percent of the way across`} onChange={(e) => slide(Number(e.target.value))} />
        </label>
        <a href="#four">Four more buildings</a>
      </div>
    </section>
  );
}
