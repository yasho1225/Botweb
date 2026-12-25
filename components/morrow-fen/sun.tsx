"use client";

 
import { useEffect, useRef } from "react";
import { useReduced } from "@/components/shared/use-media";

export const FRAMES = 24;
const src = (tall: boolean, i: number) => `/morrow-fen/sun/${tall ? "t" : "w"}${String(i).padStart(2, "0")}.webp`;
const says = [
  { at: 0, t: "Hand-blown glass, shown the way you’ll see it: by a window, over a day." },
  { at: 0.3, t: "By ten the carafe has pulled its orange in close." },
  { at: 0.52, t: "At noon every piece stands on its own color." },
  { at: 0.8, t: "Toward evening it all sets off the other way." },
];

/** One table, one day. Twenty-four renders of the same six pieces, with only the sun moved, blended as you scroll. */
export function Sun() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    const el = root.current!, pin = el.querySelector<HTMLElement>(".sun-pin")!, canvas = el.querySelector("canvas")!, x = canvas.getContext("2d", { alpha: false })!, hour = el.querySelector<HTMLElement>(".sun-hour b")!, dial = el.querySelector<HTMLElement>(".sun-dial i")!, notes = [...el.querySelectorAll<HTMLElement>(".sun-says p")];
    const frames: (HTMLImageElement | undefined)[] = []; let raf = 0, at = 0, dead = false, tall = false;
    const target = () => { if (reduced) return 0.16; const b = el.getBoundingClientRect(); return Math.max(0, Math.min(1, -b.top / (b.height - innerHeight))); };
    const nearest = (i: number) => { for (let d = 0; d < FRAMES; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; } };
    const draw = () => {
      raf = 0; const to = target(); at += (to - at) * (reduced ? 1 : 0.16); if (Math.abs(to - at) < 0.0004) at = to;
      const f = at * (FRAMES - 1), i = Math.min(FRAMES - 2, Math.floor(f)), a = nearest(i), b = nearest(i + 1), W = canvas.width, H = canvas.height;
      const put = (m?: HTMLImageElement) => { if (!m) return; const s = Math.max(W / m.width, H / m.height), w = m.width * s, h = m.height * s; x.drawImage(m, (W - w) / 2, tall ? H - h : (H - h) * 0.4, w, h); };
      if (a) { x.globalAlpha = 1; put(a); x.globalAlpha = f - i; put(b); x.globalAlpha = 1; canvas.dataset.ready = "true"; }
      const mins = 420 + at * 720, h = Math.floor(mins / 60), m = Math.floor((mins % 60) / 5) * 5; hour.textContent = `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
      dial.style.left = `${at * 100}%`; let k = 0; says.forEach((s, j) => { if (at >= s.at - 0.02) k = j; }); notes.forEach((n, j) => { n.dataset.on = String(j === k); }); pin.style.setProperty("--noon", `${Math.round(Math.sin(Math.PI * at) * 100)}%`);
      if (at !== to) ask();
    };
    const ask = () => { if (!raf && !dead) raf = requestAnimationFrame(draw); };
    const load = () => {
      const now = innerWidth / innerHeight < 0.85; if (frames.length && now === tall) return; tall = now; frames.length = 0;
      // Every fourth frame first, so an early scroll already has a whole day to move through.
      const order = Array.from({ length: FRAMES }, (_, i) => i).sort((p, q) => Number(p % 4 !== 0) - Number(q % 4 !== 0) || p - q), kind = now;
      const next = () => { const i = order.shift(); if (i === undefined || dead || kind !== tall) return; const m = new Image(); m.src = src(kind, i); m.decode().then(() => { if (kind === tall) { frames[i] = m; ask(); } }).catch(() => {}).finally(next); };
      frames[0] = undefined; (reduced ? [0] : [0, 1, 2, 3]).forEach(next);
    };
    const size = () => { const d = Math.min(1.5, devicePixelRatio); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; load(); ask(); };
    size(); const ro = new ResizeObserver(size); ro.observe(canvas); window.addEventListener("scroll", ask, { passive: true });
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("scroll", ask); };
  }, [reduced]);

  return (
    <section ref={root} className="sun" aria-label="A day of light on six pieces of glass">
      <div className="sun-pin">
        <h1>Morrow <i>&amp;</i> Fen</h1>
        <picture><source media="(max-aspect-ratio: 85/100)" srcSet={src(true, 0)} /><img src={src(false, 0)} alt="Six pieces of colored glass on a pale table, throwing long tinted shadows." width={1600} height={900} fetchPriority="high" /></picture>
        <canvas aria-hidden />
        <div className="sun-says">{says.map((s, i) => <p key={s.at} data-on={i === 0}>{s.t}</p>)}</div>
        <div className="sun-hour" aria-hidden><b>7:00 am</b><span className="sun-dial"><i /></span></div>
      </div>
    </section>
  );
}
