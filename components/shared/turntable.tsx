"use client";

import { useEffect, useRef } from "react";

const COUNT = 36;
const src = (i: number) => `/outpace/turn/${String(i).padStart(2, "0")}.webp`;

/**
 * Draws one of 36 pre-rendered angles to a canvas. The parent owns the angle through a
 * ref (in frames, any real number) so pointer, scroll and inertia can all drive it.
 */
export function Turntable({ frame, className, label }: { frame: React.RefObject<number>; className?: string; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const imgs: HTMLImageElement[] = [];
    let raf = 0, last = -1, near = false;
    const load = () => {
      // First angle, then every fourth, then the rest: usable long before it is complete.
      const order = Array.from({ length: COUNT }, (_, i) => i).sort((a, b) => (a % 4 ? 1 : 0) - (b % 4 ? 1 : 0) || a - b);
      order.forEach((i) => { const im = new Image(); im.decoding = "async"; im.src = src(i); im.onload = () => { last = -1; }; imgs[i] = im; });
    };
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!near) return;
      const want = ((Math.round(frame.current) % COUNT) + COUNT) % COUNT;
      if (want === last) return;
      let i = want;
      for (let k = 0; k < COUNT && !(imgs[i]?.complete && imgs[i].naturalWidth); k++) i = (want + (k % 2 ? -1 : 1) * Math.ceil((k + 1) / 2) + COUNT) % COUNT;
      const im = imgs[i];
      if (!im?.naturalWidth) return;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(im, 0, 0, c.width, c.height);
      last = want;
    };
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near && !imgs.length) load(); }, { rootMargin: "60% 0px" });
    io.observe(c);
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [frame]);

  return <canvas ref={canvas} width={900} height={620} className={className} role="img" aria-label={label} />;
}
