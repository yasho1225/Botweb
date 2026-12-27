"use client";

import { useState } from "react";
import { watches } from "./data";
import { Score } from "./score";
import { capital, counts, say, word, type Minute } from "./strike";
import { useStrike } from "./use-strike";

const ROUNDS: { time: Minute; others: Minute[] }[] = [
  { time: { h: 3, m: 0 }, others: [{ h: 5, m: 0 }, { h: 3, m: 30 }] },
  { time: { h: 2, m: 17 }, others: [{ h: 3, m: 2 }, { h: 2, m: 32 }] },
  { time: { h: 4, m: 50 }, others: [{ h: 4, m: 35 }, { h: 5, m: 20 }] },
];
const ORDER = [[1, 0, 2], [2, 1, 0], [0, 2, 1]];

function why(t: Minute) {
  const c = counts(t);
  const s = [`${capital(word(c.hour))} low for the hour.`];
  if (c.quarter) s.push(`${capital(word(c.quarter))} ${c.quarter === 1 ? "pair" : "pairs"} for the ${c.quarter === 1 ? "quarter" : "quarters"}, so ${word(c.quarter * 15)}.`);
  if (c.minute) s.push(`${capital(word(c.minute))} high for ${c.minute === 1 ? "one more minute" : `${word(c.minute)} more minutes`}.`);
  if (!t.m) s.push("Then nothing, so it is exactly the hour.");
  return s.join(" ");
}

/** The question every buyer has: could I read it? They find out by reading it. */
export function Lesson() {
  const [round, setRound] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [heard, setHeard] = useState(false);
  const [watch, setWatch] = useState(false);
  const { time, lit, busy, strike } = useStrike(watches[1].voice);
  const r = ROUNDS[round], all = [r.time, ...r.others], answer = say(r.time);
  const right = pick === answer, last = round === ROUNDS.length - 1;
  const next = (n: number) => { setRound(n); setPick(null); setHeard(false); };
  return (
    <section className="lesson" data-busy={busy || undefined} aria-labelledby="lesson-t">
      <h2 id="lesson-t">Could you read it? Try.</h2>
      <p className="lesson-how">Low strikes are hours. A pair, high then low, is a quarter of an hour. High strikes are the minutes left over.</p>
      <div className="lesson-stage">
        <button type="button" className="press" onClick={() => { setHeard(true); strike(r.time); }}>{busy ? "Skip to the end" : heard ? "Hear it again" : "Listen"}</button>
        <div className="lesson-score" data-open={right || (watch && heard) || undefined}>
          {right ? <Score time={r.time} /> : watch && heard && time ? <Score time={r.time} lit={lit} /> : <span className="lesson-hidden">{heard ? "What time was that?" : `Time ${word(round + 1)} of ${word(ROUNDS.length)}`}</span>}
        </div>
        <label className="see"><input type="checkbox" checked={watch} onChange={(e) => setWatch(e.target.checked)} /><span>Show me the strikes</span></label>
      </div>
      <div className="lesson-picks" role="group" aria-label="What time was that?">
        {ORDER[round].map((i) => {
          const s = say(all[i]);
          return <button key={s} type="button" aria-pressed={pick === s} data-right={(pick === s && right) || undefined} data-wrong={(pick === s && !right) || undefined} onClick={() => setPick(s)}>{capital(s)}</button>;
        })}
      </div>
      <div className="lesson-end">
        <p role="status">{!pick ? "" : right ? `Yes. ${why(r.time)}` : "Not that one. Listen again, and count the low ones first."}</p>
        {right && (last ? <p>That’s all there is to learn. <button type="button" className="text" onClick={() => next(0)}>Start over</button></p> : <button type="button" className="text" onClick={() => next(round + 1)}>Try a harder one</button>)}
      </div>
    </section>
  );
}
