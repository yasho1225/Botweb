"use client";

import { useState } from "react";
import { clock, exhibitions } from "./data";
import { Plan } from "./plan";

export function Night() {
  const [hour, setHour] = useState(21);
  const open = exhibitions.filter((e) => hour >= e.opens && hour < e.closes);
  const mood = hour < 20 ? "The guards are still lighting candles. Go downstairs first." : hour < 23 ? "The busiest hours, which here means you may see someone else." : hour < 26 ? "Most people have gone home. This is the good part." : "Last lamps. Finish on the stair and walk out under the sky.";
  return (
    <div className="night" style={{ "--h": (hour - 18) / 8 } as React.CSSProperties}>
      <label htmlFor="hour">When will you arrive?</label>
      <output htmlFor="hour" className="night-time">{clock(hour)}</output>
      <input id="hour" type="range" min={18} max={26} step={1} value={hour} onChange={(e) => setHour(+e.target.value)} aria-valuetext={`${clock(hour)}, ${open.length} rooms open`} />
      <p className="night-mood" aria-live="polite">{mood}</p>
      <Plan hour={hour} />
      <ul>
        {exhibitions.map((e) => (
          <li key={e.slug} data-open={open.includes(e) || undefined}><span>{e.title}</span><span>{open.includes(e) ? `Open until ${clock(e.closes)}` : hour < e.opens ? `Opens at ${clock(e.opens)}` : "Closed for the night"}</span></li>
        ))}
      </ul>
    </div>
  );
}
