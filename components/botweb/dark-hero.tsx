"use client";

import { useEffect, useRef } from "react";
import { REDUCED } from "@/components/shared/use-media";

const PIC = "/afterlight/threads.webp";

/**
 * Afterlight's own opening screen, live: the dark room, the title and the lamp the visitor carries. The lights stay off
 * and the lamp is smaller than on the site itself. It hangs on the billboard and it is the room behind it, always the
 * same size, so one becomes the other. The lamp is a small window that moves over a lit copy of the room. Only that
 * window moves, nothing is painted again, so it costs a slow computer nothing.
 */
export function DarkHero({ alt = "", tall }: { alt?: string; /** The upright picture, for phones. */ tall?: string }) {
  const picture = (text: string) => (
    <picture>{tall && <source media="(max-aspect-ratio: 95/100)" srcSet={tall} />}<img src={PIC} alt={text} width={1760} height={1120} loading={tall ? "lazy" : "eager"} decoding="async" /></picture>
  );
  return (
    <div className="dark" data-dark>
      <div className="dark-off">{picture(alt)}<span aria-hidden>Afterlight</span></div>
      <div className="dark-lamp" aria-hidden><div className="dark-lit">{picture("")}<span>Afterlight</span></div></div>
    </div>
  );
}

/** Moves the lamp in every copy of the room at once. It follows the hand like it does on Afterlight, and swings on its own when nobody holds it. */
export function Lamplight() {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const board = root.current!.closest<HTMLElement>("[data-stop=board]")!, still = matchMedia(REDUCED).matches;
    let x = 50, y = 46, tx = x, ty = y, held = -1e9, raf = 0, last = 0, near = false;
    const rooms = () => [...document.querySelectorAll<HTMLElement>("[data-dark]")].filter((r) => r.offsetParent);
    const show = () => { for (const r of rooms()) { r.style.setProperty("--x", x.toFixed(2)); r.style.setProperty("--y", y.toFixed(2)); } };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const k = 1 - 0.93 ** (Math.min(64, t - last) / 16.7);
      last = t;
      if (t - held > 3200) { tx = 50 + 15 * Math.sin(t / 3100); ty = 51 + 10 * Math.sin(t / 1900 + 1); }
      x += (tx - x) * k; y += (ty - y) * k;
      show();
    };
    const move = (e: PointerEvent) => {
      if (!near) return;
      const here = document.documentElement.hasAttribute("data-arrived") ? board.querySelector("[data-dark]") : rooms().find((r) => !board.contains(r));
      const r = here?.getBoundingClientRect();
      if (!r?.width) return;
      const px = ((e.clientX - r.left) / r.width) * 100, py = ((e.clientY - r.top) / r.height) * 100;
      if (px < 0 || px > 100 || py < 0 || py > 100) return;
      tx = px; ty = py; held = performance.now();
      if (still) { x = tx; y = ty; show(); }
    };
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (near && !still) { last = performance.now(); raf = requestAnimationFrame(loop); }
    });
    io.observe(board);
    window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerdown", move, { passive: true });
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", move); };
  }, []);
  return <span ref={root} hidden />;
}
