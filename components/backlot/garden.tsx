"use client";

import { useRef, useState } from "react";
import { beds } from "./beds";
import { Ground, Plot } from "./plot";
import s from "./backlot.module.css";

const grows: Record<string, string> = { herbs: "herbs", marigolds: "marigolds", squash: "squash" };

/** The garden from above. Every bed can be opened; the bare ones can be asked for. */
export function Garden() {
  const [at, setAt] = useState(3);
  const [free, setFree] = useState(false);
  const [asked, setAsked] = useState<number[]>([]);
  const card = useRef<HTMLDivElement>(null);
  const b = beds[at];
  const what = [...new Set(b.crops)].map((c) => grows[c] ?? c).join(" and ");
  return (
    <Ground className={s.garden}>
      <div className={s.lot}>
        <h1>Pick a bed</h1>
        <label className={s.only}><input type="checkbox" checked={free} onChange={(e) => { setFree(e.target.checked); if (e.target.checked && b.who) setAt(beds.findIndex((x) => !x.who)); }} /><span>Show free beds only</span></label>
        <ul data-free={free || undefined}>
          {beds.map((x, i) => (
            <li key={x.n} data-taken={x.who !== null || undefined}>
              <button
                type="button" aria-pressed={i === at} disabled={free && x.who !== null}
                aria-label={`Bed ${x.n}, ${x.who ? `${x.who}, ${[...new Set(x.crops)].join(" and ")}` : "free"}`}
                onClick={() => { setAt(i); if (window.innerWidth < 900) requestAnimationFrame(() => card.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })); }}
              ><Plot b={x} />{!x.who && <span>{asked.includes(x.n) ? "Asked" : "Free"}</span>}</button>
            </li>
          ))}
        </ul>
        <p className={s.gate}>Fifth Street and the gate</p>
      </div>
      <div className={s.card} ref={card} aria-live="polite">
        <p className={s.num}>{b.n}</p>
        <h2>{b.who ?? "Nobody yet"}</h2>
        <p>{b.who ? <>Growing {what}. </> : <>4 by 8 feet, 14 inches of good soil. </>}{b.note}</p>
        {!b.who && (asked.includes(b.n) ? (
          <p className={s.ok} tabIndex={-1} ref={(el) => el?.focus({ preventScroll: true })}>Asked for. A real garden would write back by Saturday; this one is made up, so nothing was sent.</p>
        ) : (
          <form key={b.n} onSubmit={(e) => { e.preventDefault(); setAsked((a) => [...a, b.n]); }}>
            <label>Your name<input name="who" required autoComplete="name" /></label>
            <label>What do you want to grow?<input name="crop" required /></label>
            <button type="submit">Ask for bed {b.n}</button>
          </form>
        ))}
        {b.who === "Everyone" && <p className={s.ok}>Help yourself.</p>}
      </div>
    </Ground>
  );
}
