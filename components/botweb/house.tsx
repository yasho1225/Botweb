"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import spots from "@/lib/house.json";

/** Pictures between one stage and the next: the plot, then four each for the frame, the walls, the roof and the shop, then the lights (tools/town/house.sh). */
const EACH = 4, LIT = 17, SHOP_SIGN = 15;
const file = (n: number) => `/botweb/house/${n}`;
const set = (n: number) => ({ src: `${file(n)}.webp`, srcSet: `${file(n)}-s.webp 1280w, ${file(n)}.webp 1920w` });
const full = "max(100vw, 178vh)";

type Corners = number[][];
/** The group's name, laid on a board that hangs at a slight angle: the one on posts by the plot, or the one over the shop window. */
export function Lettering({ corners, board, name, lit, size = [1920, 1080], className = "" }: { corners: Corners; board?: boolean; name: string; lit?: boolean; size?: [number, number]; className?: string }) {
  const [a, b, , d] = corners.map(([x, y]) => [x * size[0], y * size[1]]), [w, h] = board ? [2500, 700] : [5700, 660];
  const lay = [(b[0] - a[0]) / w, (b[1] - a[1]) / w, (d[0] - a[0]) / h, (d[1] - a[1]) / h, a[0], a[1]];
  return (
    <svg className={`over lettering ${className}`} viewBox={`0 0 ${size[0]} ${size[1]}`} data-lit={lit || undefined}>
      <text transform={`matrix(${lay.map((v) => v.toFixed(5)).join(" ")})`} x={w / 2} y={h / 2} fontSize={Math.min(h * 0.62, (w * 1.5) / name.length)} textAnchor="middle" dominantBaseline="central">{name}</text>
    </svg>
  );
}

/**
 * The visitor's own building. Every answer in the form builds the next part of it, picture by picture, and taking an answer
 * back takes that part down again. The lights come on when the form has been sent.
 */
export function House({ stage, name }: { stage: number; name: string }) {
  const box = useRef<HTMLDivElement>(null), pictures = useRef<(HTMLImageElement | null)[]>([]);
  const [near, setNear] = useState(false), [shown, setShown] = useState(0);
  const goal = stage > 4 ? LIT : stage * EACH;
  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); eye.disconnect(); } }, { rootMargin: "120% 0px" });
    eye.observe(box.current!);
    return () => eye.disconnect();
  }, []);
  useEffect(() => {
    if (!near || shown === goal) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, next = still ? goal : shown + Math.sign(goal - shown);
    // The next picture is only shown once it is here, so nothing is ever half built.
    let left = false, timer = 0;
    const picture = pictures.current[next];
    const ready = picture && !(picture.complete && picture.naturalWidth) ? new Promise((done) => { picture.onload = picture.onerror = done; }) : Promise.resolve();
    ready.then(() => { if (!left) timer = window.setTimeout(() => setShown(next), still ? 0 : next === LIT ? 420 : 190); });
    return () => { left = true; clearTimeout(timer); };
  }, [near, shown, goal]);
  return (
    <div className="scene house" aria-hidden ref={box}>
      <div className="film-in">
        {/* eslint-disable @next/next/no-img-element */}
        <img className="shot" {...set(0)} sizes={full} alt="" loading="lazy" decoding="async" />
        {near && Array.from({ length: LIT }, (_, i) => i + 1).map((n) => (
          <img key={n} ref={(el) => { pictures.current[n] = el; }} className={n === LIT ? "shot day" : "day part"} {...set(n)} sizes={full} alt="" decoding="async" data-on={n <= shown || undefined} data-under={n < shown - 2 || undefined} style={{ "--cut": spots.cut } as CSSProperties} />
        ))}
        <img className="shot finished" {...set(LIT)} sizes={full} alt="" loading="lazy" decoding="async" />
        <Lettering className="finished" corners={spots.sign} name={name} lit />
        <Lettering className="going" corners={shown < SHOP_SIGN ? spots.board : spots.sign} board={shown < SHOP_SIGN} name={name} lit={shown === LIT} />
      </div>
    </div>
  );
}
