"use client";

import Link from "next/link";
import type { Watch } from "./data";
import { Score } from "./score";
import { chosenWatch } from "./store";
import { capital, say } from "./strike";
import { now, useStrike } from "./use-strike";

/** One watch, asked on its own page. */
export function Face({ w }: { w: Watch }) {
  const { time, lit, busy, strike } = useStrike(w.voice);
  return (
    <div className="face-ask">
      <p className="face-say">{time && !busy ? `${capital(say(time))}.` : w.sounds + "."}</p>
      <div className="face-score">{time && <Score time={time} lit={lit} />}</div>
      <p className="face-do"><button type="button" className="press" onClick={() => strike(now())}>{busy ? "Skip to the end" : time ? "Ask it again" : "Ask it the time"}</button>
        <Link className="text" href="/small-hours/your-minute" onClick={() => chosenWatch.set(w.slug)}>Ask for this one</Link></p>
      <p className="sr" role="status">{time && !busy ? `It is ${say(time)}.` : ""}</p>
    </div>
  );
}
