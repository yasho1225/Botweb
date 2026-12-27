"use client";

import { useState } from "react";
import { watches } from "./data";
import { capital, word } from "./strike";
import { useStrike } from "./use-strike";

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);

/** The rack and the hour snail, one render for each hour. The row of teeth is the control. */
export function Feeler() {
  const [h, setH] = useState(7);
  const { lit, busy, strike } = useStrike(watches[0].voice);
  return (
    <section className="feel" aria-labelledby="feel-t">
      <div className="feel-pic">
        {HOURS.map((n) => (
          // eslint-disable-next-line @next/next/no-img-element -- twelve frames of one scene, already sized
          <img key={n} src={`/small-hours/rack-${n}.webp`} width={1300} height={867} loading="lazy" decoding="async" data-on={n === h || undefined}
            alt={n === h ? `Inside the watch. A steel arm rests on step ${n} of a stepped, snail-shaped wheel. At its other end ${n === 1 ? "one tooth has" : `${word(n)} teeth have`} passed a ruby.` : ""} aria-hidden={n !== h} />
        ))}
      </div>
      <div className="feel-text">
        <h2 id="feel-t">It can’t see the time either. It feels for it.</h2>
        <p>Inside is a wheel shaped like a snail’s shell, with twelve steps. It makes one turn in twelve hours. When you press the slide, a steel finger drops until it touches a step.</p>
        <p>One o’clock is a short drop. Twelve is the longest. The further the finger falls, the more teeth go past the ruby at the other end, and every tooth is one strike.</p>
      </div>
      <div className="feel-rack">
        <div className="teeth" style={{ "--h": h } as React.CSSProperties}>
          <div className="teeth-row" aria-hidden="true">{HOURS.map((n) => <i key={n} data-in={n <= h || undefined} data-lit={(busy && n <= lit) || undefined} />)}</div>
          <input type="range" min={1} max={12} step={1} value={h} aria-label="Hour" aria-valuetext={`${word(h)} o’clock, ${h === 1 ? "one tooth" : `${word(h)} teeth`}`}
            onChange={(e) => setH(+e.target.value)} />
        </div>
        <p className="feel-say"><strong>{capital(word(h))}</strong><span>Slide along the teeth to turn the wheel</span></p>
        <button type="button" className="press" onClick={() => strike({ h, m: 0 })}>{busy ? "Stop" : "Let it strike"}</button>
      </div>
    </section>
  );
}
