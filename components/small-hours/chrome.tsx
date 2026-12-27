"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { watches } from "./data";
import { Score } from "./score";
import { sound } from "./store";
import { capital, hush, say } from "./strike";
import { now, useStrike } from "./use-strike";

export function Top() {
  const on = sound.use();
  const path = usePathname();
  const here = (p: string) => (path === p ? "page" : undefined);
  return (
    <header className="top">
      <Link href="/small-hours" className="top-name" aria-current={here("/small-hours")}>Small Hours</Link>
      <a className="top-by" target="_top" href="/work/small-hours">Concept by BotWeb</a>
      <nav aria-label="Main">
        <Link href="/small-hours#watches">Watches</Link>
        <Link href="/small-hours/workshop" aria-current={here("/small-hours/workshop")}>Workshop</Link>
        <Link href="/small-hours/your-minute" aria-current={here("/small-hours/your-minute")}>Ask for one</Link>
        <button type="button" aria-pressed={on} aria-label="Sound" onClick={() => { if (on) hush(); sound.set(!on); }}>{on ? "Sound on" : "Sound off"}</button>
      </nav>
    </header>
  );
}

/** The page ends the way it began. It is later now, and that is the only thing that has changed. */
export function LastAsk() {
  const { time, lit, busy, strike } = useStrike(watches[2].voice);
  return (
    <div className="last-ask">
      <p className="last-say">{time && !busy ? `${capital(say(time))}.` : "It’s later than when you came in."}</p>
      <div className="last-score">{time && <Score time={time} lit={lit} />}</div>
      <button type="button" className="press" onClick={() => strike(now())}>{busy ? "Skip to the end" : time ? "Ask again" : "Ask how late"}</button>
      <p className="sr" role="status">{time && !busy ? `It is ${say(time)}.` : ""}</p>
    </div>
  );
}
