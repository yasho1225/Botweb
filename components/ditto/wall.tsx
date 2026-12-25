"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useReduced } from "@/components/shared/use-media";
import { posters } from "./data";
import { PosterArt } from "./poster";

/** Where each poster is pasted, in columns of the wall. The wall repeats in both directions. */
const spots = [[0, 0, -2, 1], [1.08, 0.24, 1.5, 0.92], [2.1, -0.06, -1, 1.06], [3.22, 0.3, 2.2, 0.94], [-0.06, 1.12, 1.6, 0.96], [1.02, 1.28, -2.4, 1.04], [2.16, 1.14, 1.2, 0.95], [3.2, 1.36, -1.4, 1.02], [4.24, 0.62, 1.8, 1.08]];
const COLS = 5.36, ROWS = 2.36, ONE = spots.length;
/** The set hangs twice, one above the other, so a tall phone never runs out of wall. */
const twice = [...spots, ...spots.map(([c, r, a, s]) => [c, r + ROWS, a, s])];

/** Drag, scroll, swipe or use the arrow keys. The faster the wall moves, the further the two plates slip apart. */
export function PosterWall() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    const el = root.current!, items = [...el.querySelectorAll<HTMLElement>("a")];
    let x = 0, y = 0, tx = 0, ty = 0, vx = 0, vy = 0, slip = 0, raf = 0, down = false, moved = 0, lx = 0, ly = 0, U = 0, V = 0, W = 0, H = 0, idle = 0;
    const wrap = (v: number, m: number) => ((v % m) + m) % m;
    const measure = () => { W = el.clientWidth; H = el.clientHeight; U = W < 700 ? Math.max(W / 2.1, H * 0.2) : Math.max(W / 3.9, H * 0.4); V = U * 1.44; el.style.setProperty("--u", `${U * 0.97}px`); const one = W < 700; tx = x = x || (one ? 2.1 * U - (W - U * 1.03) / 2 : -U * 0.1); ty = y = y || (one ? -0.06 * V - (H - V) / 2 : -H * 0.36); place(); };
    const place = () => items.forEach((a, i) => {
      const [c, r, rot, s] = twice[i], w = COLS * U, h = ROWS * 2 * V;
      const X = wrap(c * U - x + U * 1.2, w) - U * 1.2, Y = wrap(r * V - y + V * 1.2, h) - V * 1.2;
      a.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) rotate(${rot}deg) scale(${s})`;
    });
    const tick = () => {
      if (!down) { tx += vx; ty += vy; vx *= 0.94; vy *= 0.94; }
      const nx = x + (tx - x) * (reduced ? 1 : 0.14), ny = y + (ty - y) * (reduced ? 1 : 0.14), sp = Math.hypot(nx - x, ny - y);
      slip += (Math.min(26, sp * 0.75) - slip) * 0.16; x = nx; y = ny; place();
      if (!reduced) { const k = sp > 0.2 ? 1 : 0; el.style.setProperty("--sx", `${((tx - x) * 0.05 * k + slip * 0.4).toFixed(1)}`); el.style.setProperty("--sy", `${(slip * 0.55).toFixed(1)}`); }
      idle = sp < 0.05 && slip < 0.05 && !down ? idle + 1 : 0;
      raf = idle > 10 ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { idle = 0; if (!raf) raf = requestAnimationFrame(tick); };
    const press = (e: PointerEvent) => { if (e.button) return; down = true; moved = 0; lx = e.clientX; ly = e.clientY; vx = vy = 0; };
    const drag = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 6 && !el.hasPointerCapture(e.pointerId)) { el.setPointerCapture(e.pointerId); el.dataset.held = ""; }
      tx -= dx; ty -= dy; vx = -dx * 0.7; vy = -dy * 0.7; wake();
    };
    const lift = () => { down = false; delete el.dataset.held; wake(); };
    const click = (e: MouseEvent) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } };
    const wheel = (e: WheelEvent) => { if (e.ctrlKey) return; e.preventDefault(); const k = e.deltaMode ? 30 : 1; tx += (e.deltaX + (e.shiftKey ? e.deltaY : 0)) * k; ty += (e.shiftKey ? 0 : e.deltaY) * k; wake(); };
    const key = (e: KeyboardEvent) => { const m = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]; if (!m || (e.target as HTMLElement).tagName === "INPUT") return; e.preventDefault(); tx += m[0] * U * 0.6; ty += m[1] * U * 0.6; wake(); };
    // Tabbing to a poster brings it to the middle of the wall.
    const focus = (e: FocusEvent) => { const i = items.indexOf(e.target as HTMLElement); if (i < 0 || !(e.target as HTMLElement).matches(":focus-visible")) return; el.scrollTo(0, 0); const [c, r] = twice[i]; tx = x = c * U - (W - U * 0.9) / 2; ty = y = r * V - (H - U * 0.9 * 1.44) / 2; vx = vy = 0; place(); wake(); };
    measure(); el.dataset.ready = "";
    if (!reduced) { vx = W < 700 ? 1.2 : 9; vy = W < 700 ? 0.5 : 4; wake(); }
    const ro = new ResizeObserver(measure); ro.observe(el);
    el.addEventListener("pointerdown", press); el.addEventListener("pointermove", drag); el.addEventListener("pointerup", lift); el.addEventListener("pointercancel", lift);
    el.addEventListener("click", click, true); el.addEventListener("wheel", wheel, { passive: false }); window.addEventListener("keydown", key); el.addEventListener("focusin", focus);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("keydown", key); el.removeEventListener("pointerdown", press); el.removeEventListener("pointermove", drag); el.removeEventListener("pointerup", lift); el.removeEventListener("pointercancel", lift); el.removeEventListener("click", click, true); el.removeEventListener("wheel", wheel); el.removeEventListener("focusin", focus); };
  }, [reduced]);

  return (
    <div className="wall" ref={root}>
      {[...posters, ...posters].map((p, i) => <Link key={i} tabIndex={i < ONE ? undefined : -1} aria-hidden={i < ONE ? undefined : true} href={`/ditto-ditto/${p.slug}`} draggable={false} aria-label={`${p.title}, ${p.what.toLowerCase()}`}><PosterArt kind={p.art} words={p.words} foot={p.what} /></Link>)}
    </div>
  );
}
