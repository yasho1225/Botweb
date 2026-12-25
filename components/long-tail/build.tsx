"use client";

import { useEffect, useRef, useState } from "react";
import s from "./long-tail.module.css";

const sizes = { Small: 24, Club: 36, Huge: 48 } as const;
const inch = (n: number) => { const q = Math.round(n * 2) / 2, w = Math.floor(q); return `${w || ""}${q > w ? "½" : ""} in`; };
const foot = (n: number) => `${Math.round(n / 12)} ft`;

/** A diamond kite that puts itself together as the steps go by. Every measurement follows the size. */
export function Build() {
  const [size, setSize] = useState<keyof typeof sizes>("Club");
  const [at, setAt] = useState(0);
  const [name, setName] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const h = sizes[size], w = h * 0.89, cross = h * 0.25;
  useEffect(() => {
    const read = () => { const mid = window.innerHeight * (window.innerWidth < 900 ? 0.86 : 0.62); let n = 0; [...list.current!.children].forEach((li, i) => { if (li.getBoundingClientRect().top < mid) n = i; }); setAt(n); };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);
  const steps: [string, React.ReactNode][] = [
    ["Two sticks", <>Quarter-inch dowel. One {inch(h)} long, the other {inch(w)}. Notch both ends of each so they’ll hold string.</>],
    ["Cross them", <>Lay the short one over the long one, {inch(cross)} from the top. Tie it tight, then a dab of glue. Have a snack while it dries.</>],
    ["Run a string round", <>Through all four notches, pulled until it hums. This is the edge of the kite, so take your time here.</>],
    ["Cover it", <>Wrapping paper, a trash bag, last Sunday’s comics. Cut an inch outside the string, fold it over, tape it down.</>],
    ["Bow it and tie the bridle", <>Bend the short stick back with a string until there’s {inch(h / 9)} of gap. Then tie a line from top to bottom on the front, with a loop a third of the way down.</>],
    ["Give it a tail", <>About {foot(h * 6)}, or six times the kite. If it spins, add more. Write something on it.</>],
  ];
  const text = (name.trim() || "your name here").toLowerCase();
  return (
    <section className={s.build} data-step={at}>
      <header>
        <h1>Build one by lunch</h1>
        <fieldset><legend>How big?</legend>{(Object.keys(sizes) as (keyof typeof sizes)[]).map((k) => <label key={k}><input type="radio" name="size" checked={size === k} onChange={() => setSize(k)} /><span>{k}<small>{foot(sizes[k])} tall</small></span></label>)}</fieldset>
      </header>
      <div className={s.bench} aria-hidden>
        <svg viewBox="0 0 800 900">
          <defs>
            <linearGradient id="wood" x1="0" x2="1"><stop offset="0" stopColor="#f0d9b0" /><stop offset=".5" stopColor="#d3ad74" /><stop offset="1" stopColor="#9a7440" /></linearGradient>
            <linearGradient id="wood2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f0d9b0" /><stop offset=".5" stopColor="#d3ad74" /><stop offset="1" stopColor="#9a7440" /></linearGradient>
            <linearGradient id="left" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stopColor="#ff6d42" /><stop offset="1" stopColor="#ee3f1b" /></linearGradient>
            <linearGradient id="right" x1="1" y1="0" x2=".3" y2="1"><stop offset="0" stopColor="#e2401d" /><stop offset="1" stopColor="#bb2c10" /></linearGradient>
            <filter id="drop" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="14" dy="22" stdDeviation="16" floodColor="#14201f" floodOpacity=".34" /></filter>
            <filter id="thin" x="-300%" y="-20%" width="800%" height="150%"><feDropShadow dx="5" dy="8" stdDeviation="4" floodColor="#14201f" floodOpacity=".4" /></filter>
          </defs>
          <g className={s.whole} style={{ scale: 0.74 + (h - 24) / 92 }}>
            <g className={s.paper} filter="url(#drop)"><path d="M400 60 L160 200 L400 620 Z" fill="url(#left)" /><path d="M400 60 L640 200 L400 620 Z" fill="url(#right)" /></g>
            <path className={s.edge} pathLength={1} d="M400 60 L640 200 L400 620 L160 200 Z" />
            <rect className={s.spine} x="396" y="56" width="8" height="568" fill="url(#wood)" filter="url(#thin)" />
            <rect className={s.spar} x="156" y="196" width="488" height="8" fill="url(#wood2)" filter="url(#drop)" />
            <path className={s.knot} d="M390 190 L410 210 M410 190 L390 210 M388 200 H412 M400 188 V212" />
            <path className={s.bridle} pathLength={1} d="M400 70 Q470 210 470 270 Q466 420 400 610 M470 270 L640 520" />
            <g className={s.ribbon}>
              <path id="tail" d="M400 622 C 250 700, 560 720, 420 790 S 180 800, 210 860 S 520 850, 700 880" pathLength={1} />
              <text><textPath href="#tail" startOffset="4%">{text}</textPath></text>
            </g>
          </g>
        </svg>
      </div>
      <ol ref={list} className={s.steps}>
        {steps.map(([t, d], i) => (
          <li key={t} data-on={at === i || undefined}>
            <h2>{t}</h2><p>{d}</p>
            {i === 5 && <label>Write on it<input value={name} maxLength={22} placeholder="your name here" onChange={(e) => setName(e.target.value)} /></label>}
          </li>
        ))}
        <li className={s.fin}><h2>Now find some wind</h2><p>Stand with your back to it, let out 20 feet of line, and have a friend hold the kite up. Don’t run. Just pull.</p><button type="button" onClick={() => window.print()}>Print these steps</button></li>
      </ol>
    </section>
  );
}
