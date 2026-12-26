"use client";

import { useId, useState } from "react";

type Props = { onGone?: (part: number, stage: HTMLDivElement) => void; label?: string };

/** The dot leaves the cross until it falls into the blind spot of the right eye. */
export function Hole({ onGone, label = "Move the dot until it vanishes" }: Props) {
  const [v, setV] = useState(12);
  const id = useId();
  return (
    <div className="hole">
      <div className="paper">
        <b className="cross" aria-hidden="true" />
        <div className="run"><i className="dot" style={{ left: `${v}%` }} aria-hidden="true" /></div>
      </div>
      <div className="demo-do">
        <label htmlFor={id}>{label}</label>
        <input id={id} type="range" min={6} max={100} step={0.5} value={v} aria-valuetext={`${Math.round(v)}% of the way across`} onChange={(e) => setV(+e.target.value)} />
        {onGone && <button className="act" onClick={(e) => { onGone(v / 100, e.currentTarget.closest(".hole")!.querySelector(".run") as HTMLDivElement); setV(12); }}>It’s gone</button>}
      </div>
    </div>
  );
}
