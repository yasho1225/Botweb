"use client";

import { useState } from "react";
import { sound } from "./store";
import { compare, word } from "./strike";

const LOW = 466;
/** Cents away from a true fifth. Each new wire starts somewhere else. */
const WIRES = [-64, 78, -92, 46];
const STROKES = 9;

/** The tuner's real job: file the foot and the note falls, file the tip and it rises, and steel never comes back. */
export function Tune() {
  const on = sound.use();
  const [wire, setWire] = useState(0);
  const [off, setOff] = useState(WIRES[0]);
  const [cuts, setCuts] = useState<("foot" | "tip")[]>([]);
  const high = (c: number) => LOW * 1.5 * 2 ** (c / 1200);
  const near = Math.abs(off) <= 6, thin = !near && cuts.length >= STROKES;
  const file = (where: "foot" | "tip") => {
    if (near || thin) return;
    // A stroke takes less when the ear is close, as a careful hand does.
    const bite = Math.max(5, Math.min(24, Math.abs(off) * 0.45));
    const next = off + (where === "tip" ? bite : -bite);
    setOff(next); setCuts([...cuts, where]);
    compare({ low: LOW, high: high(next) }, on);
  };
  const fresh = () => { const n = (wire + 1) % WIRES.length; setWire(n); setOff(WIRES[n]); setCuts([]); compare({ low: LOW, high: high(WIRES[n]) }, on); };
  const say = near ? "That’s it. The two notes stop arguing and ring as one."
    : thin ? "Too thin now. It happens. The steel goes in the box, and you begin again."
    : `The second gong is too ${off < 0 ? "low" : "high"}${Math.abs(off) < 25 ? ", but only just" : ""}.`;
  return (
    <section className="tune" aria-labelledby="tune-t">
      <h2 id="tune-t">Tune one.</h2>
      <p>The second gong should stand a fifth above the first. File the foot and its note falls. File the tip and it rises. You have {word(STROKES)} strokes before the wire is too thin.</p>
      <div className="wire" aria-hidden="true">
        <span className="wire-a" />
        <span className="wire-b" style={{ transform: `translateX(${(off / 100) * 10}%)` }} data-near={near || undefined}>
          {cuts.map((c, i) => <i key={i} style={{ [c === "foot" ? "left" : "right"]: `${2 + cuts.slice(0, i).filter((x) => x === c).length * 1.7}%` }} />)}
        </span>
      </div>
      <div className="tune-do">
        <button type="button" className="press" aria-disabled={near || thin} onClick={() => file("foot")}>File the foot</button>
        <button type="button" className="press" aria-disabled={near || thin} onClick={() => file("tip")}>File the tip</button>
        <button type="button" className="text" onClick={() => (near || thin ? fresh() : compare({ low: LOW, high: high(off) }, on))}>{near || thin ? "Take a new wire" : "Strike them both"}</button>
        <p role="status">{say} {!near && !thin && cuts.length > 0 && `${STROKES - cuts.length} left.`}</p>
      </div>
    </section>
  );
}
