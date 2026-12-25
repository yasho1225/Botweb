"use client";

import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { useBox } from "@/components/worlds/use-box";
import s from "./long-tail.module.css";

type Kite = { name: string; min: number; max: number; x: number; line: number; size: number };
const kites: Kite[] = [
  { name: "Delta", min: 4, max: 15, x: 0.58, line: 0.5, size: 1.25 },
  { name: "Diamond", min: 7, max: 19, x: 0.8, line: 0.52, size: 1 },
  { name: "Box", min: 12, max: 26, x: 0.97, line: 0.44, size: 0.92 },
];
const says: [number, string][] = [
  [3, "Smoke goes straight up. Bring a book."], [6, "You can feel it on your face. The delta will go if you’re patient."], [11, "Leaves won’t hold still. This is a good Sunday."],
  [18, "Paper blows around. Everything flies, so hold on."], [24, "Small trees sway. Box kites and gloves only."], [35, "Big branches move. We go for soup instead."],
];
const crest = (x: number) => { const p = [[0, 0.715], [0.26, 0.63], [0.5, 0.53], [0.78, 0.42], [1, 0.367]]; let i = 1; while (i < 4 && p[i][0] < x) i++; const [a, b] = [p[i - 1], p[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };

/** Three kites that each like a different wind, and one slider for the weather. */
export function Wind() {
  const reduced = useReduced();
  const [mph, setMph] = useState(9);
  const [ref, box] = useBox<HTMLDivElement>();
  const cv = useRef<HTMLCanvasElement>(null);
  const wind = useRef(9), shown = useRef(9), body = useRef(kites.map(() => ({ a: 0.05, v: 0 })));
  const redraw = useRef<(() => void) | null>(null);
  useEffect(() => { wind.current = mph; if (reduced) redraw.current?.(); }, [mph, reduced]);

  useEffect(() => {
    const c = cv.current!, { w: W, h: H } = box;
    if (!W) return;
    const g = c.getContext("2d")!, d = Math.min(window.devicePixelRatio || 1, 2), small = W < 700;
    c.width = W * d; c.height = H * d;
    const k = Math.max(W / 1280, H / 889), ix = (W - 1280 * k) * 0.5, iy = (H - 889 * k) * 0.62;
    const S = Math.min(W * (small ? 0.15 : 0.052), H * 0.085);
    const tail = (x: number, y: number, t: number, w: number, n: number, color: string, wide: number) => {
      // Slack hangs down, wind pulls it out flat.
      const flat = Math.min(1, w / 14); g.strokeStyle = color; g.lineWidth = wide; g.lineJoin = "round"; g.beginPath(); g.moveTo(x, y);
      let px = x, py = y;
      for (let i = 1; i <= n; i++) { const a = Math.PI / 2 + flat * 1.25 + Math.sin(i * 0.42 - t * (2 + w * 0.32)) * (0.16 + flat * 0.34); px += Math.cos(a) * S * 0.15; py += Math.sin(a) * S * 0.15; g.lineTo(px, py); }
      g.stroke();
    };
    const tri = (pts: number[][], a: string, b: string) => { const f = g.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
    const shapes = [
      () => { tri([[0, -S * 0.7], [-S * 1.5, S * 0.5], [0, S * 0.3]], "#fff", "#cfd8d5"); tri([[0, -S * 0.7], [S * 1.5, S * 0.5], [0, S * 0.3]], "#f0431f", "#b92b0f"); tri([[0, -S * 0.3], [-S * 0.16, S * 0.7], [S * 0.16, S * 0.7]], "#22302f", "#101817"); },
      () => { tri([[0, -S], [-S * 0.74, -S * 0.18], [0, S * 1.1]], "#ff6a3d", "#ee3f1b"); tri([[0, -S], [S * 0.74, -S * 0.18], [0, S * 1.1]], "#e5401c", "#b3270c"); g.strokeStyle = "rgba(255,235,220,.8)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -S); g.lineTo(0, S * 1.1); g.moveTo(-S * 0.74, -S * 0.18); g.lineTo(S * 0.74, -S * 0.18); g.stroke(); },
      () => { for (const y of [-S * 0.95, S * 0.35]) { const h = S * 0.62, a = S * 0.6, b = S * 0.34; tri([[-a, y], [0, y - b], [0, y - b + h], [-a, y + h]], "#7d1c0b", "#5e1407"); tri([[a, y], [0, y - b], [0, y - b + h], [a, y + h]], "#8f2410", "#6c1809"); tri([[-a, y], [0, y + b], [0, y + b + h], [-a, y + h]], "#fff", "#d9e0dd"); tri([[a, y], [0, y + b], [0, y + b + h], [a, y + h]], "#22302f", "#101817"); } g.strokeStyle = "#d8b98a"; g.lineWidth = Math.max(1, S * 0.03); for (const [x, o] of [[-S * 0.6, 0], [S * 0.6, 0], [0, S * 0.34]]) { g.beginPath(); g.moveTo(x, -S * 0.95 + o); g.lineTo(x, S * 0.97 + o); g.stroke(); } },
    ];
    const frame = (t: number, dt: number) => {
      const w = shown.current + (reduced ? 0 : Math.sin(t * 0.9) * shown.current * 0.05);
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
      kites.forEach((q, i) => {
        const gust = reduced ? 0 : Math.sin(t * (0.8 + i * 0.23) + i * 2);
        const mad = w > q.max ? Math.min(1, (w - q.max) / 5) : 0, up = Math.min(1, Math.max(0, (w - q.min) / 4));
        const want = up * (1.02 + gust * 0.05) - mad * 0.62 + (mad ? Math.sin(t * 5.2 + i) * 0.26 * mad : 0);
        const b = body.current[i];
        if (dt) { b.v += ((Math.max(0.02, want) - b.a) * 7 - b.v * 3.2) * dt; b.a += b.v * dt; } else b.a = Math.max(0.02, want);
        const fx = small ? [0.5, 0.84, 1.06][i] : q.x, nx = (fx * W - ix) / (1280 * k), x0 = fx * W, y0 = iy + crest(Math.min(1, nx)) * 889 * k + H * 0.05;
        const L = H * q.line * (small ? 0.62 : 1), slope = 0.36, a = slope * -0.8 + b.a * 1.3, r = L * (0.3 + 0.7 * Math.min(1, Math.max(0, b.a)));
        const x = x0 - Math.cos(a) * r, y = y0 - Math.sin(a) * r, aloft = Math.min(1, Math.max(0, b.a * 1.6));
        g.strokeStyle = "rgba(20,32,31,.7)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x + x0) / 2 + 6, (y + y0) / 2 + (1 - Math.min(1, w / 16)) * L * 0.16, x, y); g.stroke();
        if (i < 2 && aloft > 0.1) tail(x + S * 0.1, y + S * q.size * (i ? 0.95 : 0.6), t, w, i ? 26 : 12, i ? "#14201f" : "#f0431f", Math.max(1.6, S * 0.045));
        g.save(); g.translate(x, y); g.rotate((1 - aloft) * -1.25 + 0.24 * aloft + gust * 0.05 * aloft + mad * Math.sin(t * 6.1 + i) * 0.9); g.scale(q.size, q.size * (1 - (1 - aloft) * 0.45)); shapes[i](); g.restore();
        g.font = `500 ${small ? 14 : 17}px ${getComputedStyle(c).fontFamily}`; g.fillStyle = aloft > 0.4 ? "#14201f" : "#fff"; g.textAlign = "center"; g.fillText(q.name, Math.min(W - 34, x), aloft > 0.4 ? y - S * q.size * 1.5 : y + S * 1.25);
      });
    };
    if (reduced) { redraw.current = () => { shown.current = wind.current; frame(1.3, 0); }; redraw.current(); return () => { redraw.current = null; }; }
    let raf = 0, last = performance.now();
    const t0 = last;
    const tick = (now: number) => { const dt = Math.min(0.033, Math.max(0, now - last) / 1000); last = now; shown.current += (wind.current - shown.current) * Math.min(1, dt * 2.4); frame(Math.max(0, now - t0) / 1000, dt || 0.001); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [box, reduced]);

  const flies = kites.filter((q) => mph >= q.min + 1 && mph <= q.max).map((q) => q.name.toLowerCase());
  const said = says.find(([m]) => mph <= m)![1];
  return (
    <section ref={ref} className={s.wind}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/worlds/hill-1280.webp" srcSet="/worlds/hill-1280.webp 1280w, /worlds/hill-2560.webp 2560w" sizes="(max-aspect-ratio: 7/5) 144vh, 100vw" alt="" />
      <canvas ref={cv} aria-hidden />
      <div className={s.said}>
        <h1>How windy is it?</h1>
        <p className={s.mph} aria-hidden>{mph}<small>mph</small></p>
        <p role="status">{said} <span className="sr">{flies.length ? `Flying: ${flies.join(", ")}.` : "Nothing is flying."}</span></p>
      </div>
      <label className={s.gust}>
        <span className="sr">Wind in miles per hour</span>
        <input type="range" min={0} max={35} value={mph} onChange={(e) => setMph(+e.target.value)} aria-valuetext={`${mph} miles per hour`} />
        <span className={s.scale} aria-hidden>{[0, 5, 10, 15, 20, 25, 30, 35].map((n) => <i key={n}>{n}</i>)}</span>
      </label>
    </section>
  );
}
