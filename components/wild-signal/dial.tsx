"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useCallback, useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { midSentence, species } from "./data";
import { Listen } from "./listen";

const LAST = species.length - 1;
const TICKS = 121;

/** A radio dial. `value` runs 0 to 5; species sit on whole numbers and static lives between them. */
export function Dial() {
  const [active, setActive] = useState(1);
  const strip = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pos = useRef({ v: 1, target: 1, drag: false, raf: 0 });
  const reduced = useReduced();

  const paint = useCallback(() => {
    const { v } = pos.current;
    strip.current?.style.setProperty("--v", String(v));
    stage.current?.style.setProperty("--static", String(Math.min(1, Math.abs(v - Math.round(v)) * 2.2)));
    setActive(Math.max(0, Math.min(LAST, Math.round(v))));
  }, []);
  const go = useCallback((to: number) => {
    const p = pos.current;
    p.target = Math.max(-0.2, Math.min(LAST + 0.2, to));
    cancelAnimationFrame(p.raf);
    if (reduced) { p.v = p.target; paint(); return; }
    const step = () => {
      p.v += (p.target - p.v) * (p.drag ? 0.45 : 0.16);
      if (Math.abs(p.target - p.v) < 0.002) { p.v = p.target; paint(); return; }
      paint();
      p.raf = requestAnimationFrame(step);
    };
    p.raf = requestAnimationFrame(step);
  }, [paint, reduced]);
  useEffect(() => { const p = pos.current; paint(); return () => cancelAnimationFrame(p.raf); }, [paint]);

  const drag = useRef({ x: 0, v: 0, last: 0, vel: 0 });
  const s = species[active];
  return (
    <section id="dial" className="dial" aria-labelledby="dial-title">
      <h2 id="dial-title">Tune in to someone.</h2>
      <div className="dial-stage" ref={stage}>
        {species.map((x, i) => (
          <div key={x.slug} className="dial-photo" data-on={i === active || undefined} aria-hidden={i !== active}>
            {i === active ? (
              <ViewTransition name={`sp-${x.slug}`} share="surface" default="none"><div className="dial-img"><Image src={x.image} alt={x.alt} fill sizes="(max-aspect-ratio: 4/5) 150vw, 70vw" style={{ objectPosition: x.pos }} /></div></ViewTransition>
            ) : (
              <div className="dial-img"><Image src={x.image} alt="" fill sizes="(max-aspect-ratio: 4/5) 150vw, 70vw" style={{ objectPosition: x.pos }} /></div>
            )}
          </div>
        ))}
        <div className="dial-static" aria-hidden />
        <div className="dial-copy" key={s.slug}>
          <p className="dial-tune">{s.tune}</p>
          <h3>{s.name}</h3>
          <p>{s.short}</p>
          <Link href={`/wild-signal/species/${s.slug}`} className="pill">Meet the {midSentence(s.name)}</Link>
        </div>
        <Listen call={s.call} name={s.name} />
      </div>
      <div
        className="dial-strip" ref={strip} role="slider" tabIndex={0} aria-label="Tuning dial, from lowest voice to highest" aria-valuemin={0} aria-valuemax={LAST} aria-valuenow={active} aria-valuetext={`${s.name}, ${s.tune}`}
        onKeyDown={(e) => {
          const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
          const to = d ? active + d : e.key === "Home" ? 0 : e.key === "End" ? LAST : null;
          if (to === null) return;
          e.preventDefault();
          go(Math.max(0, Math.min(LAST, to)));
        }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pos.current.drag = true; drag.current = { x: e.clientX, v: pos.current.v, last: e.clientX, vel: 0 }; }}
        onPointerMove={(e) => {
          if (!pos.current.drag) return;
          const w = e.currentTarget.offsetWidth * 0.32;
          drag.current.vel = e.clientX - drag.current.last; drag.current.last = e.clientX;
          go(drag.current.v - (e.clientX - drag.current.x) / w);
        }}
        onPointerUp={(e) => {
          pos.current.drag = false;
          const w = e.currentTarget.offsetWidth * 0.32;
          const moved = Math.abs(e.clientX - drag.current.x);
          // A tap tunes to what was tapped; a flick carries on to the next station.
          const b = e.currentTarget.getBoundingClientRect();
          const to = moved < 6 ? pos.current.v + (e.clientX - b.left - b.width / 2) / w : pos.current.target - (drag.current.vel / w) * 5;
          go(Math.max(0, Math.min(LAST, Math.round(to))));
        }}
        onPointerCancel={() => { pos.current.drag = false; go(active); }}
      >
        <div className="dial-scale">
          {Array.from({ length: TICKS }, (_, i) => <i key={i} data-major={i % 24 === 0 || undefined} style={{ left: `${((i / (TICKS - 1)) * LAST) * 32}%` }} />)}
          {species.map((x, i) => <span key={x.slug} style={{ left: `${i * 32}%` }} data-on={i === active || undefined}>{x.name}</span>)}
        </div>
        <b aria-hidden />
      </div>
      <p className="dial-ends" aria-hidden><span>Lower voices</span><span>Higher voices</span></p>
    </section>
  );
}
