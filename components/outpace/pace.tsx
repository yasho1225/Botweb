"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { clock, KM_PER_MILE, shoeFor, shoes } from "./data";

const FAST = 170, SLOW = 560;
const races = [{ n: "5K", km: 5 }, { n: "10K", km: 10 }, { n: "Half", km: 21.0975 }, { n: "Marathon", km: 42.195 }];

/** Set how fast you run and the whole screen goes there: a foggy hill, a beach in the morning, or race day. */
export function Pace() {
  const [pace, setPace] = useState(345);
  const [unit, setUnit] = useState<"mi" | "km">("mi");
  const shoe = shoeFor(pace), per = unit === "mi" ? "mile" : "kilometer";
  const shown = clock(unit === "mi" ? pace * KM_PER_MILE : pace);
  return (
    <section id="pace" className="pace" aria-labelledby="pace-t" style={{ "--p": (SLOW - pace) / (SLOW - FAST) } as React.CSSProperties}>
      <div className="pace-scenes" aria-hidden>
        {shoes.map((s) => <Image key={s.slug} data-on={s === shoe || undefined} src={`/outpace/${s.scene}.webp`} alt="" fill sizes="(max-width: 900px) 110vh, 106vw" style={{ objectPosition: s.scenePos }} />)}
      </div>
      <div className="pace-in">
        <h2 id="pace-t">What’s your pace?</h2>
        <p className="pace-num" aria-hidden>{shown}</p>
        <div className="pace-set">
          <span className="pace-slide">
            <label htmlFor="pace-range" className="sr">Your pace, slow to fast</label>
            <span aria-hidden>Slower</span>
            {/* Reversed so that dragging right always means faster. */}
            <input id="pace-range" type="range" min={-SLOW} max={-FAST} step={5} value={-pace} aria-valuetext={`${shown} per ${per}. Shoe: ${shoe.name}`} onChange={(e) => setPace(-Number(e.target.value))} />
            <span aria-hidden>Faster</span>
          </span>
          <fieldset><legend className="sr">Units</legend>{(["mi", "km"] as const).map((u) => <label key={u}><input type="radio" name="unit" checked={unit === u} onChange={() => setUnit(u)} /><span>per {u === "mi" ? "mile" : "km"}</span></label>)}</fieldset>
        </div>
        <dl>{races.map((r) => <div key={r.n}><dt>{r.n}</dt><dd>{clock(pace * r.km)}</dd></div>)}</dl>
        <p className="pace-say">At this pace, run in <Link href={`/outpace/shoes/${shoe.slug}`}>{shoe.name}</Link></p>
      </div>
    </section>
  );
}
