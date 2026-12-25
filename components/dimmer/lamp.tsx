"use client";

import { useState } from "react";

const fixes = [
  ["hood", "Put a hood on it", "A flat metal shade sends the light to the ground, where the feet are. Nothing shines up and nothing shines into your eyes."],
  ["warm", "Use a warmer bulb", "Look for 2,200 K or lower on the box. Blue light scatters most in the air, so amber light keeps more of the sky dark."],
  ["sensor", "Let it sleep", "A motion sensor wakes the lamp when somebody walks by. The rest of the night belongs to the owls."],
] as const;

const spark = Array.from({ length: 90 }, (_, i) => { const f = (k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; return [Math.round(f(1) * 700), Math.round(f(2) ** 1.3 * 470), Math.round((0.7 + f(3) ** 3 * 2) * 10) / 10]; });

export function Lamp() {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const done = fixes.filter(([k]) => on[k]).length;
  return (
    <section id="lamp" className="d-lamp" data-done={done} data-hood={on.hood || undefined} data-warm={on.warm || undefined} data-sensor={on.sensor || undefined}>
      <div className="d-lamp-copy">
        <h2>Start with one bad lamp</h2>
        <ul>
          {fixes.map(([k, name, why]) => (
            <li key={k}>
              <button type="button" aria-pressed={!!on[k]} onClick={() => setOn({ ...on, [k]: !on[k] })}><i />{name}</button>
              <p>{why}</p>
            </li>
          ))}
        </ul>
        <p className="d-lamp-end" role="status">{["The sky is orange and nobody sees better.", "One down. The sky noticed.", "Nearly. One more and the neighbors sleep too.", "That’s all it takes. Now the next lamp."][done]}</p>
      </div>
      <svg viewBox="0 0 700 760" role="img" aria-label="A street lamp. Each fix you choose changes where its light goes.">
        <defs>
          <radialGradient id="up" cx="350" cy="214" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="var(--beam)" stopOpacity=".95" /><stop offset="1" stopColor="var(--beam)" stopOpacity="0" /></radialGradient>
          <linearGradient id="down" x1="0" y1="214" x2="0" y2="700" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="var(--beam)" stopOpacity=".95" /><stop offset="1" stopColor="var(--beam)" stopOpacity=".28" /></linearGradient>
        </defs>
        <g className="d-stars">{spark.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
        <circle className="d-up" cx="350" cy="214" r="420" fill="url(#up)" />
        <path className="d-down" d="M318 214h64L590 700H110Z" fill="url(#down)" />
        <ellipse className="d-pool" cx="350" cy="700" rx="240" ry="26" fill="var(--beam)" />
        <rect className="d-dark" x="0" y="700" width="700" height="60" />
        <path className="d-dark" d="M343 214h14v486h-14z" />
        <rect className="d-bulb" x="322" y="186" width="56" height="34" rx="17" />
        <path className="d-dark d-hood" d="M296 206c4-34 30-50 54-50s50 16 54 50z" />
        <path className="d-dark" d="M0 700V520h92v-26l44-38 44 38v206z" />
        <rect className="d-window" x="112" y="556" width="46" height="58" />
        <g className="d-walker"><circle cx="0" cy="-88" r="11" /><path d="M-9-74c4-5 14-5 18 0l4 38-7 2 1 34h-6l-3-30-5 30h-6l3-36-6-2z" /></g>
      </svg>
    </section>
  );
}
