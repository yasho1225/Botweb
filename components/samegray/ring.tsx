"use client";

import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";

const N = 132;
/** Fixed scatter, so the ring is the same for everybody and on every visit. */
const dots = Array.from({ length: N }, (_, i) => {
  const r = (k: number) => { const v = Math.sin((i + 1) * k) * 43758.5453; return v - Math.floor(v); };
  return { a: (i / N) * Math.PI * 2 + r(12.99) * 0.05, d: [0.7, 0.8, 0.9, 1][i % 4] + (r(78.23) - 0.5) * 0.045, h: r(37.7) * 360, s: 0.85 + r(9.17) * 0.3 };
});

/** A ring of dots that always changes color at one speed. Turning it is what hides the change. */
export function Ring({ children }: { children?: React.ReactNode }) {
  const reduced = useReduced();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [turning, setTurning] = useState(false);
  const [chosen, setChosen] = useState<boolean | null>(null);
  const running = chosen ?? !reduced;
  const spin = useRef(false);
  const time = useRef({ color: 0, angle: 0, speed: 0 });
  useEffect(() => { spin.current = turning; }, [turning]);

  useEffect(() => {
    const c = canvas.current!, x = c.getContext("2d")!, t = time.current;
    let frame = 0, last = 0, seen = false;
    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.485, size = R * 0.034;
      for (const d of dots) {
        const a = d.a + t.angle;
        x.fillStyle = `hsl(${(d.h + t.color * 130) % 360} 92% 62%)`;
        x.beginPath(); x.arc(w / 2 + Math.cos(a) * d.d * (R - size), h / 2 + Math.sin(a) * d.d * (R - size), size * d.s, 0, 7); x.fill();
      }
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      t.color += dt;
      // The turn swings back and forth, as in the original experiment, so nobody gets dizzy going one way.
      const want = spin.current ? 0.85 * Math.sign(Math.sin(now / 1900)) : 0;
      t.speed += (want - t.speed) * Math.min(1, dt * 9);
      t.angle += t.speed * dt;
      draw();
      frame = requestAnimationFrame(tick);
    };
    const go = () => { cancelAnimationFrame(frame); last = 0; if (running && seen && !document.hidden) frame = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); });
    const ro = new ResizeObserver(draw);
    io.observe(c); ro.observe(c);
    document.addEventListener("visibilitychange", go);
    return () => { cancelAnimationFrame(frame); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", go); };
  }, [running]);

  return (
    <div className="ring">
      <canvas ref={canvas} role="img" aria-label="A ring of 132 colored dots. Each one keeps changing color." />
      <div className="ring-in">
        {children}
        <i className="fix" aria-hidden="true" />
        <p className="ring-do">
          <button className="act" aria-pressed={turning} onClick={() => { setTurning(!turning); if (!turning) setChosen(true); }}>{turning ? "Stop the ring" : "Turn the ring"}</button>
          <button className="quiet" onClick={() => { setChosen(!running); if (running) setTurning(false); }}>{running ? "Pause everything" : "Start the colors"}</button>
        </p>
        <p className="ring-note" role="status">{turning ? "Did the dots stop changing? They didn’t." : "Keep your eyes on the white dot."}</p>
      </div>
    </div>
  );
}
