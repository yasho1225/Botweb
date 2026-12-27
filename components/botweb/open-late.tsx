"use client";

import { useEffect, useState } from "react";
import ElasticSlider from "@/components/react-bits/elastic-slider";
import { townLink } from "./town-link";

const clock = (h: number) => { const m = Math.round(((h % 1) * 60) / 15) * 15, q = (Math.floor(h) + (m === 60 ? 1 : 0)) % 24; return `${q % 12 || 12}:${String(m % 60).padStart(2, "0")} ${q < 12 ? "am" : "pm"}`; };

/** The mission, told by the town: everyone goes home, and one place can still be found. Scrolling lets the evening fall; the slider hands the hour over. */
export function OpenLate() {
  const [hour, setHour] = useState(17);
  useEffect(() => {
    townLink.onHour = (h) => setHour(Math.round(h * 4) / 4);
    return () => { townLink.onHour = () => {}; };
  }, []);
  return (
    <section id="mission" className="stop late" data-stop="open" aria-labelledby="mission-title">
      <div className="pin">
        <h2 id="mission-title"><span>You close at five.</span> <span>Your website doesn’t.</span></h2>
        <p>Somebody nearby is looking for exactly what your group does. We make sure they find you, at any hour.</p>
        <div className="time">
          <ElasticSlider value={hour} startingValue={17} maxValue={24} isStepped stepSize={0.25} onChange={(h) => { setHour(h); townLink.hour = h; townLink.wake(); }} formatValue={clock} ariaLabel="Time of day in the town" thickness={6} activeThickness={10} restOpacity={1} valuePosition="top" thumb thumbColor="#ffbf3f" />
        </div>
      </div>
    </section>
  );
}

const groups = [
  { id: "school", name: "School clubs", text: "Meetings, tryouts and trips, all in one place." },
  { id: "foodbank", name: "Food banks", text: "What’s open today, and what you need donated." },
  { id: "shelter", name: "Shelters", text: "How to get help, and how to give it." },
  { id: "garden", name: "Community groups", text: "The garden, the choir, the Saturday repair table." },
];
export function Who() {
  return (
    <section id="who" className="stop who" data-stop="who" aria-labelledby="who-title">
      <div className="pin">
        <h2 id="who-title">Who we put on the map</h2>
        <ul>{groups.map((g) => <li key={g.name} data-helped><h3>{g.name}</h3><p>{g.text}</p></li>)}</ul>
        <div className="labels" aria-hidden>{groups.map((g) => <span key={g.id} data-label={g.id}><b>{g.name}</b></span>)}</div>
      </div>
    </section>
  );
}
