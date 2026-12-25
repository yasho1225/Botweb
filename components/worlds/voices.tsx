"use client";

import { useEffect, useMemo, useRef } from "react";
import { penFor } from "./fit";
import { useBox, type WorldProps } from "./use-box";
import s from "./worlds.module.css";

/** How tall each letter stands on each beat, as if it were holding a note. Four bars, then round again. */
const TUNE = [
  [0.5, 0.86, 0.66, 0.96, 0.4, 0.74, 0.9, 0.58],
  [0.72, 0.46, 0.9, 0.6, 0.82, 0.38, 0.64, 0.94],
  [0.94, 0.62, 0.42, 0.78, 0.56, 0.96, 0.48, 0.7],
  [0.44, 0.76, 0.96, 0.5, 0.88, 0.6, 0.8, 0.4],
];

type Letter = { c: string; row: number; x: number; w: number; sx: number; asc: number; dsc: number; left: number };

/** A practice room with the lights down. The letters are where the light comes through, and they stretch like voices. The one under the pointer takes the solo. */
export function Voices({ name, live, run = 0, reduced, onSing }: WorldProps & { onSing?: (i: number, count: number) => void }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const over = useRef(-1);

  const set = useMemo(() => {
    if (!box.w || !ref.current) return null;
    const small = box.w < 700, side = small ? 14 : 24, gap = small ? 5 : 10;
    const pen = penFor(ref.current.querySelector(`.${s.sung}`)!);
    const per = small ? 8 : 15;
    const rows: string[] = [];
    for (const w of name.toUpperCase().trim().split(/\s+/)) {
      if (rows.length && (rows.at(-1)! + w).length < per && rows.length > 1) rows[rows.length - 1] += " " + w;
      else if (rows.length && (rows.at(-1)! + w).length <= per * 0.75) rows[rows.length - 1] += " " + w;
      else if (rows.length < 3) rows.push(w); else rows[2] += " " + w;
    }
    const letters: Letter[] = rows.flatMap((r, row) => {
      // A space is a wider gap, not a letter.
      const cs = [...r].filter((c) => c !== " "), breaks = [...r].length - cs.length, word = gap * 3.2;
      const m = cs.map((c) => pen.measureText(c));
      const wide = m.map((k) => k.actualBoundingBoxLeft + k.actualBoundingBoxRight);
      const sx = (box.w - side * 2 - gap * (m.length - 1) - word * breaks) / wide.reduce((p, q) => p + q, 0);
      let x = side, i = 0;
      return [...r].flatMap((c) => {
        if (c === " ") { x += word; return []; }
        const k = m[i], l = { c, row, x, w: wide[i++] * sx, sx, asc: k.actualBoundingBoxAscent, dsc: k.actualBoundingBoxDescent, left: k.actualBoundingBoxLeft };
        x += l.w + gap; return [l];
      });
    });
    const top = small ? 74 : Math.max(76, box.h * 0.095);
    const room = box.h * (small ? 0.62 : 0.72) - top;
    return { letters, rows: rows.length, top, tall: (room - 14 * (rows.length - 1)) / rows.length };
  }, [name, box, ref]);

  useEffect(() => {
    const cv = canvas.current;
    if (!set || !cv) return;
    const { w: W, h: H } = box, g = cv.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 2 : 1.5);
    cv.width = W * dpr; cv.height = H * dpr;
    const { letters, top, tall, rows } = set;
    const st = getComputedStyle(cv.previousElementSibling!), font = `${st.fontWeight} 100px ${st.fontFamily}`;
    const h = letters.map((_, i) => TUNE[0][i % 8]), v = letters.map(() => 0), glow = letters.map(() => 0);
    // The room with its lights up, shown only through the letters.
    const lit = new Image();
    const cover = () => { const k = Math.max(W / lit.naturalWidth, H / lit.naturalHeight), w = lit.naturalWidth * k, t = lit.naturalHeight * k; return [(W - w) * (W < 700 ? 0.62 : 0.5), (H - t) * 0.4, w, t] as const; };
    const put = (solo: number) => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
      g.font = font; g.textAlign = "left";
      letters.forEach((l, i) => {
        glow[i] += ((i === solo ? 1 : 0) - glow[i]) * 0.14;
        const px = Math.max(0.12, h[i]) * tall, sy = px / (l.asc + l.dsc);
        // The top row hangs from above and the last row stands on the floor, so two rows sing at each other.
        const y = l.row && l.row === rows - 1 ? top + (tall + 14) * (l.row + 1) - 14 - px : top + (tall + 14) * l.row;
        g.save(); g.globalAlpha = 0.78 + 0.22 * glow[i]; g.fillStyle = "#fff";
        g.translate(l.x + l.left * l.sx, y + l.asc * sy); g.scale(l.sx, sy); g.fillText(l.c, 0, 0); g.restore();
      });
      if (!lit.complete || !lit.naturalWidth) return;
      g.globalCompositeOperation = "source-in";
      g.drawImage(lit, ...cover());
      // Whoever has the solo gets the warm light.
      g.globalCompositeOperation = "source-atop";
      letters.forEach((l, i) => { if (glow[i] > 0.02) { g.fillStyle = `rgba(255,214,150,${glow[i] * 0.72})`; g.fillRect(l.x - 2, 0, l.w + 4, H); } });
    };
    const still = () => { glow.fill(0); const s = Math.min(3, letters.length - 1); glow[s] = 1; put(s); };
    lit.onload = () => { if (!live || reduced) still(); };
    lit.src = W * dpr > 1400 ? "/worlds/room-lit-2400.webp" : "/worlds/room-lit-1200.webp";
    if (!live || reduced) { still(); return; }
    let raf = 0, last = performance.now();
    const born = last;
    if (run) h.fill(0.12);
    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      const t = Math.max(0, now - born) / 1000, bar = Math.floor(t / 1.15), solo = over.current >= 0 ? over.current : (bar * 5 + 3) % letters.length;
      letters.forEach((_, i) => {
        let to = TUNE[bar % 4][(i + (i >> 3) * 3) % 8];
        if (over.current >= 0) to = i === over.current ? 1 : Math.abs(i - over.current) === 1 ? 0.62 : 0.34;
        if (t < 0.02 * i) to = 0.12;
        v[i] += ((to - h[i]) * 120 - v[i] * 15) * dt; h[i] += v[i] * dt;
      });
      put(solo);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); lit.onload = null; };
  }, [set, box, live, run, reduced]);

  const which = (e: React.PointerEvent) => {
    if (!set) return -1;
    const r = e.currentTarget.getBoundingClientRect(), k = box.w / r.width;
    const x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    const row = Math.floor((y - set.top) / (set.tall + 14));
    return set.letters.findIndex((l) => l.row === row && x >= l.x - 6 && x <= l.x + l.w + 6);
  };
  return (
    <div
      ref={ref} className={`${s.world} ${s.voices}`}
      onPointerMove={(e) => { if (e.pointerType === "mouse") over.current = which(e); }}
      onPointerLeave={() => { over.current = -1; }}
      onPointerDown={(e) => { const i = which(e); over.current = i; if (i >= 0) onSing?.(i, set!.letters.length); }}
      onPointerUp={(e) => { if (e.pointerType !== "mouse") over.current = -1; }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/worlds/room-dark-1200.webp" srcSet="/worlds/room-dark-1200.webp 1200w, /worlds/room-dark-2400.webp 2400w" sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" alt="" className={s.cover} style={{ objectPosition: `${box.w < 700 ? 62 : 50}% 40%` }} />
      <span className={s.sung} aria-hidden>{name}</span>
      <canvas ref={canvas} className={s.full} aria-hidden />
      <i className={s.shade} />
    </div>
  );
}
