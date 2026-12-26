"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";

gsap.registerPlugin(ScrollTrigger);
const STRIPES = ["#ff3d2e", "#0fc06a", "#4a37ff"];
/** Twelve places, as parts of the picture: x, y. The third number is which stripe runs in front. */
const WIDE = [[.12, .17, 0], [.38, .13, 1], [.64, .19, 2], [.89, .14, 0], [.2, .48, 2], [.46, .45, 0], [.73, .5, 1], [.95, .47, 2], [.08, .81, 1], [.33, .79, 2], [.59, .82, 0], [.85, .8, 1]];
const TALL = [[.17, .13, 0], [.5, .11, 1], [.83, .14, 2], [.17, .38, 2], [.5, .36, 0], [.83, .39, 1], [.17, .63, 1], [.5, .61, 2], [.83, .64, 0], [.17, .88, 0], [.5, .86, 1], [.83, .89, 2]];

/** Draws the balls. `lift` 0: stripes in front. 1: stripes gone. The ball itself is one picture, drawn twelve times. */
export function useBalls() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const lift = useRef(0);
  const ball = useRef<HTMLImageElement | null>(null);
  const draw = useCallback(() => {
    const c = canvas.current, x = c?.getContext("2d");
    if (!c || !x || !ball.current) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const s = Math.max(2, Math.round((Math.max(w, h) / 235) * dpr)), W = c.width, H = c.height;
    const places = w > h * 1.15 ? WIDE : TALL, r = (w > h * 1.15 ? Math.min(w * 0.1, h * 0.145) : Math.min(w * 0.145, h * 0.115)) * dpr;
    for (let y = 0, i = 0; y < H; y += s, i++) { x.fillStyle = STRIPES[i % 3]; x.fillRect(0, y, W, s); }
    for (const [px, py, k] of places) {
      const cx = px * W, cy = py * H;
      x.drawImage(ball.current, cx - r, cy - r, r * 2, r * 2);
      if (lift.current >= 1) continue;
      const from = cx - r - 1 + (2 * r + 2) * lift.current;
      x.fillStyle = STRIPES[k];
      const first = Math.floor((cy - r) / s) - 1;
      for (let i = first; i * s < cy + r; i++) if (((i % 3) + 3) % 3 === k) x.fillRect(from, i * s, cx + r + 1 - from, s);
    }
  }, []);
  useEffect(() => {
    const img = new Image();
    img.onload = () => { ball.current = img; draw(); };
    img.src = "/samegray/ball.webp";
    const size = new ResizeObserver(draw);
    if (canvas.current) size.observe(canvas.current);
    return () => { size.disconnect(); img.onload = null; };
  }, [draw]);
  return { canvas, set: useCallback((v: number) => { lift.current = v; draw(); }, [draw]) };
}

const ALT = "Twelve balls behind thin stripes of red, green and blue. They look orange, green and violet.";

/** The version you hold: a slider lifts the stripes. */
export function BallsByHand() {
  const { canvas, set } = useBalls();
  const [v, setV] = useState(0);
  const id = useId();
  return (
    <div className="demo balls-demo">
      <canvas ref={canvas} role="img" aria-label={ALT} />
      <div className="demo-do">
        <label htmlFor={id}>Slide the stripes away</label>
        <input id={id} type="range" min={0} max={100} value={v} aria-valuetext={v < 5 ? "Stripes in front of the balls" : v > 95 ? "Stripes gone, all twelve balls are gray" : `${v}% lifted`} onChange={(e) => { setV(+e.target.value); set(+e.target.value / 100); }} />
      </div>
    </div>
  );
}

/** The version in the story: first the question, then the stripes leave as you scroll. */
export function Twelve() {
  const reduced = useReduced();
  const { canvas, set } = useBalls();
  const root = useRef<HTMLElement>(null);
  const [lifted, setLifted] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const t = ScrollTrigger.create({
      trigger: root.current, start: "top top", end: "bottom bottom",
      onUpdate: ({ progress }) => { const p = gsap.utils.clamp(0, 1, (progress - 0.22) / 0.46); set(p); setLifted(p > 0.6); },
    });
    return () => t.kill();
  }, [reduced, set]);

  const toggle = () => { setLifted(!lifted); set(lifted ? 0 : 1); };
  return (
    <section className="twelve" id="balls" ref={root} aria-labelledby="balls-h" data-still={reduced}>
      <div className="twelve-in">
        <canvas ref={canvas} role="img" aria-label={ALT} />
        <div className="twelve-say">
          <h2 id="balls-h" className="sr">Twelve balls, one color</h2>
          <p className="big" data-on={!lifted} aria-hidden={lifted}>Twelve balls. How many colors?</p>
          <p className="big" data-on={lifted} aria-hidden={!lifted}>One. The stripes did the rest.</p>
          <p>{lifted ? "Every ball is the same picture of the same gray ball. We use this to check whether a map key can still be read at the size of a phone." : "Name them before you go on. The colors get stronger if you lean back."}</p>
          {reduced && <button className="act" onClick={toggle}>{lifted ? "Put the stripes back" : "Lift the stripes"}</button>}
          <Link href="/samegray/findings/twelve-balls" className="plain">Why it happens</Link>
        </div>
      </div>
    </section>
  );
}
