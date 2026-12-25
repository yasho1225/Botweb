"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Moon } from "./moon";
import { clock, isWalk, moonName, nights, say, type Sky } from "./sky";
import s from "./dimmer.module.css";

const never = () => () => {};
const dark = (n: Sky) => (n.from === null ? "The moon is up all night, so go and enjoy the moon." : `Properly dark from ${clock(n.from)} to ${clock(n.to!)}.`);

/** Six weeks of real nights. The moons are where they will be; the walks fall where the dark does. */
export function Calendar() {
  const live = useSyncExternalStore(never, () => true, () => false);
  const all = useMemo(() => (live ? nights(Date.now(), 42) : []), [live]);
  const first = Math.max(0, all.findIndex(isWalk));
  const [picked, setPick] = useState<number | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const done = useRef<HTMLParagraphElement>(null);
  const at = picked ?? first, n = all[at], lead = all[0]?.day ?? 0;
  const choose = (i: number) => { setPick(i); setSent(null); };
  const keys = (e: React.KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = Math.min(all.length - 1, Math.max(0, at + by));
    choose(to);
    (e.currentTarget.children[to + 0] as HTMLElement | undefined)?.focus();
  };
  return (
    <div className={s.cal}>
      <div className={s.tonight}>
        <h1 className="sr">Dark nights</h1>
        <div className={s.face}>{n && <Moon key={at} lit={Math.max(n.lit, 0.02)} waxing={n.waxing} size={560} />}</div>
        <div aria-live="polite">
          <h2 className="big">{n ? say(n.noon, { weekday: "long", month: "long", day: "numeric" }) : "Dark nights"}</h2>
          {n && <p>{moonName(n)}, {Math.round(n.lit * 100)}% lit. {dark(n)}</p>}
        </div>
        {n && isWalk(n) && (sent === null ? (
          <form onSubmit={(e) => { e.preventDefault(); setSent(String(new FormData(e.currentTarget).get("who")).trim()); setTimeout(() => done.current?.focus(), 0); }}>
            <p>There’s a walk. Meet at the boat ramp at {clock(Math.max(n.from! - 1800000, n.noon + 6.5 * 3600000))}. Bring a coat, leave the flashlight.</p>
            <label><span>Your name</span><input name="who" required autoComplete="name" /></label>
            <button type="submit">Save me a spot</button>
          </form>
        ) : <p ref={done} tabIndex={-1} className={s.saved}>See you there{sent && `, ${sent}`}. (This is a made-up site, so nothing was sent or saved.)</p>)}
      </div>
      <div className={s.month}>
        <div className={s.moons} role="radiogroup" aria-label="Pick a night" onKeyDown={keys}>
          {all.map((d, i) => (
            <button key={d.noon} type="button" role="radio" aria-checked={i === at} tabIndex={i === at ? 0 : -1} onClick={() => choose(i)} style={i ? undefined : { gridColumnStart: lead + 1 }} data-walk={isWalk(d) || undefined} aria-label={`${say(d.noon, { weekday: "long", month: "long", day: "numeric" })}, ${moonName(d)}${isWalk(d) ? ", walk" : ""}`}>
              <Moon lit={d.lit} waxing={d.waxing} size={88} />
              <span>{say(d.noon, i === 0 || say(d.noon, { day: "numeric" }) === "1" ? { month: "short", day: "numeric" } : { day: "numeric" })}{isWalk(d) && <em>walk</em>}</span>
            </button>
          ))}
        </div>
        <p>Times are worked out for our hill, to within a few minutes. Clouds are not included.</p>
      </div>
    </div>
  );
}
