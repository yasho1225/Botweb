"use client";

import { useEffect, useRef } from "react";

/** A photograph of the full moon with the night side taken away. */
export function Moon({ lit, waxing, size, className }: { lit: number; waxing: boolean; size: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, px = Math.round(size * Math.min(window.devicePixelRatio || 1, 2)), r = px / 2;
    const img = new Image();
    img.onload = () => {
      cv.width = cv.height = px;
      const g = cv.getContext("2d")!, k = 2 * lit - 1, side = waxing ? 1 : -1;
      g.translate(r, r);
      // Lit half, plus or minus the terminator's ellipse, feathered the way a curved edge falls into shade.
      const soft = Math.max(1, px * 0.02);
      g.filter = `blur(${soft}px)`;
      g.beginPath();
      g.arc(0, 0, r * 1.1, -Math.PI / 2, Math.PI / 2, side < 0);
      g.ellipse(0, 0, Math.max(0.01, Math.abs(k) * r), r * 1.1, 0, Math.PI / 2, -Math.PI / 2, k > 0 ? side < 0 : side > 0);
      g.fill();
      g.filter = "none";
      g.globalCompositeOperation = "source-in"; g.drawImage(img, -r, -r, px, px);
      g.globalCompositeOperation = "destination-in"; g.beginPath(); g.arc(0, 0, r - 0.5, 0, 7); g.fill();
      // Earthlight on the dark side.
      g.globalCompositeOperation = "destination-over"; g.globalAlpha = 0.1; g.beginPath(); g.arc(0, 0, r - 0.5, 0, 7); g.clip(); g.drawImage(img, -r, -r, px, px);
    };
    img.src = px > 260 ? "/dimmer/moon-900.webp" : "/dimmer/moon-240.webp";
    return () => { img.onload = null; };
  }, [lit, waxing, size]);
  return <canvas ref={ref} className={className} style={{ width: size, height: size }} aria-hidden />;
}
