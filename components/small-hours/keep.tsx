"use client";

import Link from "next/link";
import { ArtImage } from "@/components/shared/art-image";
import { watchBy } from "./data";
import { Engraving } from "./score";
import { chosenMinute, chosenWatch } from "./store";
import { capital, minuteWord, say, word } from "./strike";
import { useStrike } from "./use-strike";

const two = (n: number) => String(n).padStart(2, "0");

export function MinuteInput({ id }: { id: string }) {
  const t = chosenMinute.use();
  return <input id={id} className="minute-in" type="time" required value={`${two(t.h)}:${two(t.m)}`} onChange={(e) => { const [h, m] = e.target.value.split(":").map(Number); if (e.target.value && Number.isFinite(h + m)) chosenMinute.set({ h, m }); }} />;
}

/** The plain steel back, with the visitor's own minute cut into it as its strikes. */
export function Keep({ title, children, link }: { title: React.ReactNode; children: React.ReactNode; link?: boolean }) {
  const t = chosenMinute.use();
  const w = watchBy(chosenWatch.use())!;
  const { time, lit, busy, strike } = useStrike(w.voice);
  const same = time && time.h === t.h && time.m === t.m;
  const id = link ? "keep-home" : "keep-page";
  return (
    <section className="keep" aria-labelledby={`${id}-t`}>
      <div className="keep-pic">
        <ArtImage src="/small-hours/back.webp" tall="/small-hours/back-tall.webp" asMade priority={!link} alt="The plain steel back of the watch, lying on linen." />
        <div className="keep-cut"><Engraving key={`${t.h}:${t.m}`} time={t} lit={busy && same ? lit : 99} /></div>
      </div>
      <div className="keep-text">{link ? <h2 id={`${id}-t`}>{title}</h2> : <h1 id={`${id}-t`}>{title}</h1>}{children}</div>
      <div className="keep-set">
        <label htmlFor={id}>Your minute</label>
        <MinuteInput id={id} />
        <p className="keep-say" aria-live="polite">{capital(word(t.h % 12 || 12))} {minuteWord(t.m)}<span className="sr">, engraved on the back</span></p>
        <div className="keep-do">
          <button type="button" className="press" onClick={() => strike(t)} aria-label={busy ? "Stop" : `Hear ${say(t)}`}>{busy ? "Stop" : "Hear it"}</button>
          {link && <Link className="text" href="/small-hours/your-minute">Ask for a watch with it</Link>}
        </div>
      </div>
    </section>
  );
}
