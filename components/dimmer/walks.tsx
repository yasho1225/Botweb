"use client";

import { useSyncExternalStore } from "react";
import { darkSaturdays, moonAge, moonLit } from "./astro";

const spots = [["The old quarry", "Park by the red gate. Bring a blanket and something warm."], ["Mill Pond dock", "Flat path, wheelchair friendly, and the stars show up twice."], ["Hadley’s back field", "Hot cider. Please say hello to the cows quietly."], ["The school roof", "Forty people at a time, so come early."]];

/** The lit part of the moon at an age from 0 to 1, as a path in a 40 unit circle. */
function moon(age: number) {
  const r = 18, k = Math.cos(age * 2 * Math.PI) * r, right = age < 0.5;
  return `M20 2A${r} ${r} 0 0 ${right ? 1 : 0} 20 38A${Math.abs(k)} ${r} 0 0 ${(k > 0) === right ? 0 : 1} 20 2Z`;
}

function calendar(d: Date, place: string) {
  const z = (x: Date) => x.toISOString().replace(/[-:]|\.\d+/g, "");
  const end = new Date(d.getTime() + 2 * 3600000);
  const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BotWeb//Dimmer concept//EN", "BEGIN:VEVENT", `UID:${z(d)}@dimmer.concept`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(d)}`, `DTEND:${z(end)}`, `SUMMARY:Dark walk at ${place} (made-up event)`, "DESCRIPTION:Dimmer is a concept by BotWeb. The moon is real. The walk is not.", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
  a.download = "dark-walk.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

let cache: Date[] | null = null;
const dates = () => (cache ??= darkSaturdays(Date.now(), 4));
const none: Date[] = [];

export function Walks() {
  const list = useSyncExternalStore(() => () => {}, dates, () => none);
  return (
    <section id="walks" className="d-walks">
      <h2>Walks for when the moon is out of the way</h2>
      <ol>
        {spots.map(([place, note], i) => {
          const d = list[i];
          return (
            <li key={place}>
              <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" />{d && <path d={moon(moonAge(d.getTime()))} />}</svg>
              <p className="d-date">{d ? d.toLocaleDateString("en-US", { month: "long", day: "numeric" }) : "\u00a0"}<small>{d ? `Saturday, 9 PM. Moon ${Math.round(moonLit(d.getTime()) * 100)}% lit.` : "\u00a0"}</small></p>
              <div><h3>{place}</h3><p>{note}</p></div>
              <button type="button" disabled={!d} onClick={() => calendar(d, place)}>Add to calendar</button>
            </li>
          );
        })}
      </ol>
      <p className="d-note">The dates follow the real moon. The places and the people are made up.</p>
    </section>
  );
}
