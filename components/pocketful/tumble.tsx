"use client";

/* eslint-disable @next/next/no-img-element -- thirty tiny sprites moved by hand every frame */
import { useEffect, useRef } from "react";
import { useReduced } from "@/components/shared/use-media";
import { beans } from "./data";

type Body = { x: number; y: number; vx: number; vy: number; a: number; va: number; r: number; el: HTMLElement; asleep: number };

/** Loose beans that drop in, pile up and can be flicked. Small circles standing in for bean shapes keeps it cheap. */
export function Tumble({ count = 46, only }: { count?: number; only?: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const kinds = only?.length ? beans.filter((b) => only.includes(b.slug)) : beans;
  const key = kinds.map((k) => k.slug).join();

  useEffect(() => {
    const el = root.current!, sprites = [...el.children] as HTMLElement[];
    let W = el.clientWidth, H = el.clientHeight, raf = 0, on = false;
    const size = Math.max(58, Math.min(118, W * 0.08)), n = Math.min(sprites.length, W < 700 ? 26 : count);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const bodies: Body[] = sprites.slice(0, n).map((s, i) => { s.style.width = `${size}px`; s.style.display = "block"; return { x: size + rnd() * (W - size * 2), y: -size - i * size * 0.55, vx: (rnd() - 0.5) * 4, vy: 0, a: rnd() * 360, va: (rnd() - 0.5) * 8, r: size * 0.4, el: s, asleep: 0 }; });
    sprites.slice(n).forEach((s) => { s.style.display = "none"; });
    const step = () => {
      for (const b of bodies) { b.vy += 0.62; b.x += b.vx; b.y += b.vy; b.a += b.va; b.vx *= 0.992; b.va *= 0.985; }
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const p = bodies[i], q = bodies[j], dx = q.x - p.x, dy = q.y - p.y, min = p.r + q.r, d2 = dx * dx + dy * dy;
          if (d2 >= min * min || d2 === 0) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, push = (min - d) / 2;
          p.x -= nx * push; p.y -= ny * push; q.x += nx * push; q.y += ny * push;
          const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
          if (v < 0) { const m = v * 0.62; p.vx += nx * m; p.vy += ny * m; q.vx -= nx * m; q.vy -= ny * m; }
        }
        for (const b of bodies) {
          if (b.y > H - b.r) { b.y = H - b.r; if (b.vy > 0) b.vy *= -0.24; b.vx *= 0.93; b.va = b.va * 0.8 + (b.vx / b.r) * 57 * 0.2; }
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.4; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.4; }
        }
      }
    };
    const place = () => { for (const b of bodies) b.el.style.transform = `translate(${b.x - size / 2}px, ${b.y - size * 0.375}px) rotate(${b.a}deg)`; };
    let still = 0;
    const loop = () => { raf = 0; step(); place(); const e = bodies.reduce((s, b) => s + Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va) * 0.2, 0) / n; still = e < 1.1 ? still + 1 : 0; if (on && still < 50) raf = requestAnimationFrame(loop); };
    const wake = () => { still = 0; if (on && !raf && !reduced) raf = requestAnimationFrame(loop); };
    if (reduced) { for (let i = 0; i < 500; i++) step(); place(); }
    const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) wake(); }); seen.observe(el);
    let lx = 0, ly = 0;
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, dx = Math.max(-26, Math.min(26, x - lx)), dy = Math.max(-26, Math.min(26, y - ly)); lx = x; ly = y;
      if (reduced || y < -60) return; let hit = false;
      for (const b of bodies) if (Math.hypot(b.x - x, b.y - y) < size * 0.8) { b.vx += dx * 0.42; b.vy += dy * 0.42 - 1.2; b.va += dx * 0.5; hit = true; }
      if (hit) wake();
    };
    const tap = (e: PointerEvent) => {
      const box = el.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top; if (y < -20 || y > H || reduced || (e.target as Element).closest("a,button,input")) return;
      for (const b of bodies) { const d = Math.hypot(b.x - x, b.y - y); if (d < size * 2.6) { const f = 1 - d / (size * 2.6); b.vy -= 20 * f; b.vx += ((b.x - x) / (d || 1)) * 12 * f; b.va += (rnd() - 0.5) * 30; } } wake();
    };
    const ro = new ResizeObserver(() => { W = el.clientWidth; H = el.clientHeight; wake(); }); ro.observe(el);
    window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerdown", tap);
    return () => { cancelAnimationFrame(raf); seen.disconnect(); ro.disconnect(); window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", tap); };
  }, [reduced, count, key]);

  return <div ref={root} className="tumble" aria-hidden>{Array.from({ length: count }, (_, i) => { const b = kinds[(i * 5 + (i >> 3)) % kinds.length]; return <img key={i} src={`/pocketful/${b.slug}-s.webp`} alt="" width={240} height={Math.round((240 * b.h) / b.w)} />; })}</div>;
}
