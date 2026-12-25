"use client";

import { useEffect, useRef } from "react";
import { useBox, type WorldProps } from "./use-box";
import { penFor } from "./fit";
import s from "./worlds.module.css";

const NODES = 56;

/** A kite over a hill at dusk. The name is its tail, letter by letter, and it follows wherever the kite goes. */
export function Kite({ name, live, run = 0, reduced }: WorldProps) {
  const [ref, box] = useBox<HTMLDivElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const pull = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const cv = canvas.current, { w: W, h: H } = box;
    if (!cv || !W || !label.current) return;
    const g = cv.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    const tall = H > W;
    const st = getComputedStyle(label.current);
    const pen = penFor(label.current);
    pen.font = `${st.fontWeight} 100px ${st.fontFamily}`;

    // Where the kite rests and where the far end of its tail hangs.
    const home = tall ? { x: W * 0.76, y: H * 0.2 } : { x: W * 0.83, y: H * 0.235 };
    const far = tall ? { x: W * 0.1, y: H * 0.47 } : { x: W * 0.06, y: H * 0.41 };
    const K = Math.min(W * (tall ? 0.17 : 0.07), H * 0.115); // half the kite's height
    const span = Math.hypot(home.x - far.x, home.y - far.y);
    const lead = K * 1.35, room = span * 1.02 - lead;
    const chars = [...name];
    const adv = chars.map((_, i) => pen.measureText(chars.slice(0, i + 1).join("")).width);
    const size = Math.min((room / (adv.at(-1)! * 0.985)) * 100, H * (tall ? 0.15 : 0.235), W * 0.2);
    const u = (size / 100) * 0.985, total = adv.at(-1)! * u;
    const font = `${st.fontWeight} ${size}px ${st.fontFamily}`;

    const drift = Array.from({ length: NODES }, () => ({ x: 0, y: 0 }));
    const kite = { x: 0, y: 0, vx: 0, vy: 0 };
    const pts = Array.from({ length: NODES }, () => ({ x: 0, y: 0, d: 0 }));

    const place = (t: number, open: number) => {
      const wave = Math.min(H * 0.05, size * 0.3);
      let d = 0;
      for (let i = 0; i < NODES; i++) {
        const k = i / (NODES - 1);
        // An S from the kite down to the far end, with a wave running along it that grows toward the tip.
        const bx = home.x + (far.x - home.x) * k * open, by = home.y + (far.y - home.y) * (1 - Math.pow(1 - k, 1.7)) * open + Math.sin(k * Math.PI) * H * 0.02;
        const a = wave * (0.12 + 0.88 * k);
        const y = by + Math.sin(k * 6.6 - t * 1.75) * a + Math.sin(k * 3.1 - t * 0.9 + 1) * a * 0.55 + drift[i].y;
        const x = bx + Math.cos(k * 5 - t * 1.3) * a * 0.25 + drift[i].x;
        if (i) d += Math.hypot(x - pts[i - 1].x, y - pts[i - 1].y);
        pts[i].x = x; pts[i].y = y; pts[i].d = d;
      }
    };
    const at = (d: number) => {
      let i = 1;
      while (i < NODES - 1 && pts[i].d < d) i++;
      const a = pts[i - 1], b = pts[i], f = (d - a.d) / (b.d - a.d || 1);
      const p = pts[Math.max(0, i - 3)], q = pts[Math.min(NODES - 1, i + 2)];
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, r: Math.atan2(p.y - q.y, p.x - q.x) };
    };
    const draw = (t: number, open: number) => {
      place(t, open);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      const k = pts[0], end = Math.min(lead + total + size * 0.12, pts[NODES - 1].d);
      // The line to whoever is holding it, over the crest.
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(k.x, k.y); g.quadraticCurveTo(k.x + W * 0.02, H * 0.36, W * (tall ? 0.94 : 0.985), H * (tall ? 0.52 : 0.4)); g.stroke();
      // The tail.
      g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = Math.max(1, size * 0.008);
      g.beginPath(); g.moveTo(k.x, k.y);
      for (let i = 1; i < NODES && pts[i].d < end; i++) g.lineTo(pts[i].x, pts[i].y);
      g.stroke();
      g.font = font; g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "alphabetic";
      for (let i = 0; i < chars.length; i++) {
        if (chars[i] === " ") continue;
        const from = i ? adv[i - 1] * u : 0, mid = (from + adv[i] * u) / 2;
        const p = at(lead + total - mid);
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillText(chars[i], 0, size * 0.3); g.restore();
      }
      // The kite, banking into its own movement.
      const near = at(K * 1.4);
      const lean = (Math.atan2(k.y - near.y, k.x - near.x) + Math.PI / 2) * 0.42 + Math.max(-0.4, Math.min(0.4, kite.vx * 0.02));
      const bow = 1 + 0.05 * Math.sin(t * 2.3) + Math.max(-0.12, Math.min(0.12, kite.vy * 0.01));
      const w = K * 0.72 * bow, up = -K, mid = -K * 0.2, dn = K * 1.12;
      g.save(); g.translate(k.x, k.y); g.rotate(lean); g.translate(0, -dn * 0.86);
      const sail = (dir: number, a: string, b: string) => {
        const f = g.createLinearGradient(0, up, dir * w, dn * 0.6);
        f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f;
        g.beginPath(); g.moveTo(0, up); g.quadraticCurveTo(dir * w * 0.42, (up + mid) / 2 + K * 0.05, dir * w, mid);
        g.quadraticCurveTo(dir * w * 0.44, dn * 0.42, 0, dn); g.closePath(); g.fill();
      };
      sail(-1, "#ff6a3d", "#f7431f"); sail(1, "#e5401c", "#bd2a0e");
      g.strokeStyle = "rgba(255,236,220,.75)"; g.lineWidth = Math.max(1, K * 0.013);
      g.beginPath(); g.moveTo(0, up); g.lineTo(0, dn); g.moveTo(-w, mid); g.quadraticCurveTo(0, mid - K * 0.07, w, mid); g.stroke();
      g.restore();
    };

    if (!live || reduced) { draw(2.1, 1); return; }
    let raf = 0, last = performance.now(), t = 2.1;
    const born = last;
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000); last = now; t += dt;
      const tx = pull.current.x * W * 0.09 + Math.sin(t * 0.7) * W * 0.012, ty = pull.current.y * H * 0.1 + Math.sin(t * 1.1 + 1) * H * 0.012;
      kite.vx += ((tx - kite.x) * 9 - kite.vx * 4.4) * dt; kite.vy += ((ty - kite.y) * 9 - kite.vy * 4.4) * dt;
      kite.x += kite.vx * dt * 4; kite.y += kite.vy * dt * 4;
      drift[0].x = kite.x; drift[0].y = kite.y;
      const lag = 1 - Math.exp(-dt * 46);
      for (let i = NODES - 1; i; i--) { drift[i].x += (drift[i - 1].x * 0.985 - drift[i].x) * lag; drift[i].y += (drift[i - 1].y * 0.985 - drift[i].y) * lag; }
      const o = run ? Math.min(1, Math.max(0, now - born) / 1500) : 1;
      draw(t, 0.72 + 0.28 * (1 - Math.pow(1 - o, 4)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = cv.getBoundingClientRect();
      pull.current = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); };
  }, [box, name, live, run, reduced]);

  return (
    <div ref={ref} className={`${s.world} ${s.kite}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/worlds/hill-1280.webp" srcSet="/worlds/hill-1280.webp 1280w, /worlds/hill-2560.webp 2560w" sizes="(max-aspect-ratio: 7/5) 144vh, 100vw" alt="" className={s.cover} />
      <span ref={label} className={s.tail} aria-hidden>{name}</span>
      <canvas ref={canvas} className={s.full} aria-hidden />
      <i className={s.shade} />
    </div>
  );
}
