"use client";

import { useEffect, useRef, useState } from "react";
import type { Bed } from "./beds";
import { bed, chips } from "./plants";
import s from "./backlot.module.css";

/** One bed, drawn at whatever size it is given. */
export function Plot({ b }: { b: Bed }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const paint = () => {
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
      if (!w || (cv.width === Math.round(w * d) && cv.height === Math.round(h * d))) return;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      const g = cv.getContext("2d")!; g.scale(d, d); bed(g, w, h, b.crops, b.n * 77 + 5);
    };
    let ro: ResizeObserver | null = null;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !ro) { ro = new ResizeObserver(paint); ro.observe(cv); } }, { rootMargin: "400px" });
    io.observe(cv);
    return () => { io.disconnect(); ro?.disconnect(); };
  }, [b]);
  return <canvas ref={ref} className={s.plot} aria-hidden />;
}

/** The path between the beds. */
export function Ground({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 560;
    chips(cv.getContext("2d")!, 560);
    let on = "";
    cv.toBlob((b) => { if (b) { on = URL.createObjectURL(b); setUrl(on); } }, "image/webp", 0.85);
    return () => { if (on) URL.revokeObjectURL(on); };
  }, []);
  return <div className={`${s.ground} ${className}`} style={url ? { backgroundImage: `linear-gradient(rgb(24 16 8 / .34), rgb(24 16 8 / .34)), url(${url})` } : undefined}>{children}</div>;
}
