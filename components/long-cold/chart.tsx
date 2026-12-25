"use client";

import { useState } from "react";
import { co2At, NOW, OLDEST, samples, years } from "./data";

const W = 1600, H = 620, X = (age: number) => W - 60 - (Math.max(0, age) / OLDEST) * (W - 60), Y = (c: number) => H - ((c - 160) / 280) * H;
const line = samples.map(([a, c], i) => `${i ? "L" : "M"}${X(a).toFixed(1)} ${Y(c).toFixed(1)}`).join("");

/** The whole record lying on its side, with a reader you can move by hand or by keyboard. */
export function Chart() {
  const [at, setAt] = useState(1000);
  const age = ((1000 - at) / 1000) * OLDEST, now = at === 1000, c = now ? NOW : co2At(age);
  return (
    <figure className="chart">
      <figcaption><strong>{Math.round(c)}</strong> parts per million, {now ? "in 2025" : `${years(age)} years ago`}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Carbon dioxide over 805,000 years. It swings between about 174 and 299 parts per million, then climbs to 427.">
        {[200, 300, 400].map((v) => <g key={v}><line x1="0" x2={W} y1={Y(v)} y2={Y(v)} /><text x="0" y={Y(v) - 10}>{v}</text></g>)}
        <path d={line} /><path d={`M${X(0)} ${Y(312)}L${W - 60} ${Y(NOW)}`} className="now" /><circle cx={W - 60} cy={Y(NOW)} r="11" className="dot" />
        <line className="reader" x1={now ? W - 60 : X(age)} x2={now ? W - 60 : X(age)} y1="0" y2={H} /><circle cx={now ? W - 60 : X(age)} cy={Y(c)} r="15" />
      </svg>
      <input type="range" min={0} max={1000} value={at} onChange={(e) => setAt(+e.target.value)} aria-label="Move through time" aria-valuetext={`${Math.round(c)} parts per million, ${now ? "2025" : `${years(age)} years ago`}`} />
      <div className="chart-ends" aria-hidden><span>805,000 years ago</span><span>Today</span></div>
    </figure>
  );
}
