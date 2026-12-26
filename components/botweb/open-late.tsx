"use client";

import { useState } from "react";
import ElasticSlider from "@/components/react-bits/elastic-slider";
import { townLink } from "./town-link";

const clock = (h: number) => { const m = Math.round(((h % 1) * 60) / 15) * 15, q = (Math.floor(h) + (m === 60 ? 1 : 0)) % 24; return `${q % 12 || 12}:${String(m % 60).padStart(2, "0")} ${q < 12 ? "am" : "pm"}`; };

/** The mission, told by the town: everyone goes home, and one place can still be found. */
export function OpenLate() {
  const [hour, setHour] = useState(23);
  return (
    <section id="mission" className="stop late" data-stop="open" aria-labelledby="mission-title">
      <div className="pin">
        <h2 id="mission-title">You close at five. Your website doesn’t.</h2>
        <div className="late-foot">
          <p>Somebody nearby is looking for exactly what your group does. We make sure they find you, at any hour, for free.</p>
          <div className="time">
            <ElasticSlider value={hour} startingValue={15} maxValue={24} isStepped stepSize={0.25} onChange={(h) => { setHour(h); townLink.hour = h; townLink.wake(); }} formatValue={clock} ariaLabel="Time of day in the town" thickness={10} activeThickness={16} restOpacity={1} valuePosition="top" thumb thumbColor="#ff4a3d" />
          </div>
        </div>
      </div>
    </section>
  );
}

const groups = [
  { name: "School clubs", text: "Meetings, tryouts and trips, all in one place." },
  { name: "Food banks", text: "What’s open today, and what you need donated." },
  { name: "Shelters", text: "How to get help, and how to give it." },
  { name: "Community groups", text: "The garden, the choir, the Saturday repair table." },
];
export function Who() {
  return (
    <section id="who" className="stop who" data-stop="who" aria-labelledby="who-title">
      <div className="pin">
        <h2 id="who-title" className="small">Who we help</h2>
        <ul>{groups.map((g) => <li key={g.name} data-helped><strong>{g.name}</strong><span>{g.text}</span></li>)}</ul>
      </div>
    </section>
  );
}
