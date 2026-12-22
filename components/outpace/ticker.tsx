"use client";

import { useEffect, useRef } from "react";
import { usePace } from "./pace";

/** Moves at the pace on the bar: 100 px of screen for every meter you would cover. */
export function Ticker({ text, flip = false }: { text: string; flip?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const { live } = usePace();
  useEffect(() => {
    let raf = 0, x = 0, then = performance.now(), near = false;
    const el = track.current!;
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; });
    io.observe(el.parentElement!);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      if (!near || !live.current.moving) return;
      const w = el.scrollWidth / 4;
      x = (x + dt * (1000 / live.current.pace) * 100) % w;
      el.style.transform = `translate3d(${flip ? x - w : -x}px,0,0)`;
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [live, flip]);
  return <div className="tick"><p className="sr">{text}</p><div ref={track} aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i}>{text}</span>)}</div></div>;
}
