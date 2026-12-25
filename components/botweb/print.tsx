"use client";

import { useEffect, useRef } from "react";
import { REDUCED } from "@/components/shared/use-media";
import { createPress } from "./press";

/**
 * A picture printed in BotWeb's three inks. `name` is a pair in /public/botweb/print: the picture itself,
 * and a still print of it for browsers without scripts. The ink fills in once, when the picture comes into view.
 */
export function Print({ name, alt, width, height, x = 0.5, y = 0.5, className = "" }: { name: string; alt: string; width: number; height: number; x?: number; y?: number; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = root.current!, canvas = box.querySelector("canvas")!;
    let press: ReturnType<typeof createPress> = null, raf = 0, stopped = false, amount = 1;
    const picture = new Image();
    const draw = () => press?.print(picture, x, y, amount);
    const size = new ResizeObserver(draw);

    const start = async () => {
      picture.src = `/botweb/print/${name}.webp`;
      try { await picture.decode(); } catch { return; }
      if (stopped) return;
      press = createPress(canvas);
      if (!press) return;
      size.observe(canvas);
      if (matchMedia(REDUCED).matches) return draw();
      const began = performance.now();
      const fill = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - began) / 900));
        amount = 0.35 + 0.65 * (1 - (1 - t) ** 3);
        draw();
        if (t < 1) raf = requestAnimationFrame(fill);
      };
      raf = requestAnimationFrame(fill);
    };
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); void start(); } }, { rootMargin: "0px 0px -12% 0px" });
    seen.observe(box);
    return () => { stopped = true; seen.disconnect(); size.disconnect(); cancelAnimationFrame(raf); };
  }, [name, x, y]);

  return (
    <div ref={root} className={`print ${className}`}>
      {/* Resizing a print would blur its dots, so this one is served as it is. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/botweb/print/${name}-still.webp`} alt={alt} width={width} height={height} loading="lazy" style={{ objectPosition: `${x * 100}% ${y * 100}%` }} />
      <canvas aria-hidden />
    </div>
  );
}
