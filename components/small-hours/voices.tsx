"use client";

import Image from "next/image";
import Link from "next/link";
import { watches, type Watch } from "./data";
import { Score } from "./score";
import { say } from "./strike";
import { now, useStrike } from "./use-strike";

function Voice({ w }: { w: Watch }) {
  const { time, lit, busy, strike } = useStrike(w.voice);
  return (
    <article className="voice" data-w={w.file} data-busy={busy || undefined}>
      <div className="voice-crop"><Image unoptimized src="/small-hours/three.webp" alt={w.alt} width={2200} height={880} /></div>
      <button type="button" className="voice-face" onClick={() => strike(now())} aria-label={`Hear ${w.name} strike the time`} />
      <div className="voice-text">
        <h3><Link href={`/small-hours/watches/${w.slug}`}>{w.name}</Link></h3>
        <p>{w.line}</p>
        <p className="voice-row"><button type="button" className="text" onClick={() => strike(now())}>{busy ? "Stop" : w.sounds}</button><span>{w.price}</span></p>
        <div className="voice-score">{time && <Score time={time} lit={lit} />}</div>
        <p className="sr" role="status">{time && !busy ? `${w.name} says ${say(time)}.` : ""}</p>
      </div>
    </article>
  );
}

/** Three watches on one bed. Press a face and that watch answers in its own voice. */
export function Voices() {
  return (
    <section className="voices" id="watches" aria-labelledby="voices-t">
      <div className="voices-head">
        <h2 id="voices-t">Choose by ear.</h2>
        <p>Touch a face. Each one tells you the time in its own voice.</p>
      </div>
      <div className="voices-pic" aria-hidden="true"><Image unoptimized src="/small-hours/three.webp" alt="" fill /></div>
      <div className="voices-row">{watches.map((w) => <Voice key={w.slug} w={w} />)}</div>
    </section>
  );
}
