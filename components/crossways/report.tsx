"use client";

import { useEffect, useRef, useState } from "react";
import { animals } from "./data";
import { Land, Paint } from "./land";
import { Foot } from "./trails";
import { walk, type Species } from "./world";

const TALL = 1300, C = 650, LONG = 6; // six miles of road on the page
const saw = ["Crossing safely", "Waiting at the edge", "Dead on the road"];

type Slip = { mile: string; who: string; what: string; when: string; note: string };

/** The visitor does the charity's real fieldwork: say what you saw, and where on the road you saw it. */
export function Report() {
  const [at, setAt] = useState(3.4);
  const [who, setWho] = useState<Species>("deer");
  const [slip, setSlip] = useState<Slip | null>(null);
  const [copied, setCopied] = useState(false);
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => { if (slip) done.current?.focus(); }, [slip]);

  // Desktop shows the whole picture, so the sign, the prints and the road agree on where a mile is.
  const y = 1150 - (at / LONG) * 960, north = (C - y) / 10.725;
  const mile = (112 + at).toFixed(1);
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setSlip({ mile, who: animals.find((a) => a.species === who)!.name, what: String(f.get("what")), when: String(f.get("when")), note: String(f.get("note") ?? "").trim() });
  };
  const text = slip && `Crossways sighting\nMile ${slip.mile}\n${slip.who}: ${slip.what.toLowerCase()}\n${slip.when}${slip.note ? `\n${slip.note}` : ""}`;
  const dead = slip?.what === saw[2];
  const trails = slip ? [{ species: who, pace: 60, prints: walk(slip.what === saw[0]
    ? [[-62, north + 4], [-46, north - 1], [-30, north + 2], [-12, north], [0, north], [12, north], [16, north]]
    : [[-62, north + 4], [-46, north - 1], [-30, north + 2], [-13, north], ...(dead ? [] : [[-13, north - 3], [-22, north - 5], [-40, north - 6]] as [number, number][])], who, C).filter((p) => Math.abs(p.x - 1200) > 146) }] : [];

  return (
    <Land className="report" label="Report an animal by the road" picture={{ src: "/crossways/verge-2.webp", tall: TALL }} trails={trails} share={0.5}
      over={<>
        <button type="button" className="road-hit" tabIndex={-1} aria-hidden="true" onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); setSlip(null); setAt(Math.min(LONG, Math.max(0, +(((1150 / TALL - (e.clientY - b.top) / b.height) * TALL / 960) * LONG).toFixed(1)))); }} />
        <span className="mile" aria-hidden="true" style={{ top: `calc(${y}px * var(--k))` }}>MILE<b>{mile}</b></span>
      </>}>
      <Paint at="4%">WATCH</Paint>
      {/* Once a report is in, the bank is left clear for the prints. */}
      <div className="l report-say" hidden={!!slip}><h1>You know this road better than a map does.</h1><p>Crossings go where animals already try. Tell us what you saw, and where. Slide the sign, or press the road at the place.</p>
        <p className="small">Only stop where it is safe. If an animal is hurt or blocking traffic, call the police or your state wildlife agency first.</p></div>
      <div className="r report-form">
        {slip ? (
          <div className="slip" ref={done} tabIndex={-1}>
            <h1>Mile {slip.mile} is on the map.</h1>
            <p>{slip.who}, {slip.what.toLowerCase()}. {slip.when}.</p>
            <p>This is a concept site, so nothing was sent and no one will act on it. For a real animal, use your state wildlife agency’s own form.</p>
            <p className="acts"><button type="button" className="plate" onClick={() => navigator.clipboard?.writeText(text!).then(() => setCopied(true), () => setCopied(false))}>{copied ? "Copied" : "Copy the report"}</button><button type="button" className="text" onClick={() => { setSlip(null); setCopied(false); }}>Report another</button></p>
          </div>
        ) : (
          <form onSubmit={send}>
            <label htmlFor="mile">Where: mile <b>{mile}</b></label>
            <input id="mile" type="range" min={0} max={LONG} step={0.1} value={at} onChange={(e) => setAt(+e.target.value)} aria-valuetext={`Mile ${mile}`} />
            <fieldset className="feet"><legend>What was it?</legend>{animals.map((a) => <label key={a.species}><input type="radio" name="who" checked={who === a.species} onChange={() => setWho(a.species)} /><span><Foot species={a.species} />{a.name}</span></label>)}</fieldset>
            <fieldset className="saw"><legend>What was it doing?</legend>{saw.map((s, i) => <label key={s}><input type="radio" name="what" value={s} defaultChecked={!i} />{s}</label>)}</fieldset>
            <label htmlFor="when">When?</label>
            <select id="when" name="when" defaultValue="At dusk"><option>At dawn</option><option>In the day</option><option>At dusk</option><option>At night</option></select>
            <label htmlFor="note">Anything else? <i>Optional</i></label>
            <textarea id="note" name="note" rows={2} maxLength={280} />
            <button className="plate">Put it on the map</button>
          </form>
        )}
      </div>
    </Land>
  );
}
