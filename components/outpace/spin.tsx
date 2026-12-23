"use client";

import { useEffect, useRef, useState } from "react";
import { Turntable } from "@/components/shared/turntable";
import { useReduced } from "@/components/shared/use-media";

/** Drag to spin, let go and it coasts. Left alone, it turns as you scroll past. */
export function Spin() {
  const frame = useRef(31);
  const vel = useRef(0);
  const held = useRef<{ x: number } | null>(null);
  const root = useRef<HTMLElement>(null);
  const [touched, setTouched] = useState(false);
  const reduced = useReduced();

  useEffect(() => {
    let raf = 0, y = window.scrollY;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dy = window.scrollY - y;
      y = window.scrollY;
      if (held.current || !root.current) return;
      const r = root.current.getBoundingClientRect();
      if (!reduced && r.top < innerHeight && r.bottom > 0) frame.current += dy * 0.012;
      frame.current += vel.current;
      vel.current *= 0.955;
      if (Math.abs(vel.current) < 0.01) vel.current = 0;
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const nudge = (d: number) => { setTouched(true); vel.current = d * 0.2; };
  return (
    <section ref={root} className="spin" aria-labelledby="spin-t">
      <h2 id="spin-t">Turn it around.</h2>
      <div
        className="spin-stage" data-touched={touched || undefined}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); held.current = { x: e.clientX }; vel.current = 0; setTouched(true); }}
        onPointerMove={(e) => { if (!held.current) return; const d = -((e.clientX - held.current.x) / e.currentTarget.offsetWidth) * 34; held.current.x = e.clientX; frame.current += d; vel.current = vel.current * 0.6 + d * 0.4; }}
        onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }}
      >
        <Turntable frame={frame} label="The Too Soon running shoe, seen from every side as you turn it." />
        <span className="spin-hint" aria-hidden>Drag</span>
      </div>
      <div className="spin-side">
        <p>Drag the shoe to turn it. Let go and it keeps rolling for a moment.</p>
        <div><button type="button" onClick={() => nudge(-1)}>Turn left</button><button type="button" onClick={() => nudge(1)}>Turn right</button></div>
      </div>
    </section>
  );
}
