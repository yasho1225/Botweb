"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

type Preset = { tab: string; name: string; day: string; hours: string; needs: string; place: string; line: string; low: string; offer: string };
const presets: Preset[] = [
  { tab: "A food pantry", name: "Elm Street Pantry", day: "Tuesday", hours: "4 to 7 pm", needs: "Canned tomatoes, diapers, cooking oil, pasta", place: "In the hall behind the library", line: "Walk in. Take what you need. You don’t have to explain.", low: "Running low", offer: "I’ll bring it" },
  { tab: "A school club", name: "Eastside Robotics Club", day: "Thursday", hours: "3 to 5 pm", needs: "Old laptops, AA batteries, a mentor who solders", place: "Room 114, by the gym", line: "New people every week. Nobody knew how to do this at first.", low: "Could you spare", offer: "I can help" },
  { tab: "An animal shelter", name: "Shore Road Shelter", day: "Saturday", hours: "10 am to 2 pm", needs: "Clean towels, leashes, wet food, someone to walk Biscuit", place: "Last building on Shore Road", line: "Come and meet everyone. You can leave without a dog.", low: "On our list", offer: "I’ll bring it" },
];

/** The everyday case. A made-up pantry's flyer and its website, side by side: type on the paper and the page keeps up. */
export function Flyer() {
  const root = useRef<HTMLElement>(null);
  const [at, setAt] = useState(presets[0]), [name, setName] = useState(at.name), [day, setDay] = useState(at.day), [hours, setHours] = useState(at.hours), [needs, setNeeds] = useState(at.needs);
  const pick = (p: Preset) => { setAt(p); setName(p.name); setDay(p.day); setHours(p.hours); setNeeds(p.needs); setBring([]); setHelping(false); };
  const [bring, setBring] = useState<string[]>([]), [helping, setHelping] = useState(false);
  const list = [...new Set(needs.split(/[,\n]/).map((x) => x.trim()).map((x) => x.charAt(0).toUpperCase() + x.slice(1)).filter(Boolean))].slice(0, 5);
  const title = name.trim() || "Your group";

  useGSAP(() => {
    const mm = gsap.matchMedia();
    // The sheet hangs from one strip of tape, and settles as you walk past.
    mm.add("(prefers-reduced-motion: no-preference)", () => { gsap.fromTo(".paper", { rotate: -9 }, { rotate: -2.2, ease: "none", scrollTrigger: { trigger: ".paper", start: "top 95%", end: "top 25%", scrub: 0.8 } }); });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} className="plain" id="example" aria-labelledby="plain-title" data-tone="light-on-dark">
      <div className="plain-say">
        <h2 id="plain-title">Your flyer could do this.</h2>
        <p>Most groups need the same few things online: when you’re open, what you’re short of, how to help. Write on the paper, and watch the website keep up.</p>
        <div className="plain-try" role="group" aria-label="Start from">{presets.map((p) => <button key={p.tab} type="button" aria-pressed={p === at} onClick={() => pick(p)}>{p.tab}</button>)}</div>
      </div>
      <div className="paper">
        <label className="paper-name"><span className="sr-only">Name on the flyer</span><span className="paper-grow" aria-hidden style={{ fontSize: name.length > 44 ? "0.68em" : name.length > 26 ? "0.8em" : undefined }}>{name || " "}</span><textarea rows={1} value={name} maxLength={80} style={{ fontSize: name.length > 44 ? "0.68em" : name.length > 26 ? "0.8em" : undefined }} onChange={(e) => setName(e.target.value.replace(/\n/g, " "))} /></label>
        <div className="paper-row"><label htmlFor="p-day">Open every</label><select id="p-day" value={day} onChange={(e) => setDay(e.target.value)}>{days.map((d) => <option key={d}>{d}</option>)}</select></div>
        <div className="paper-row"><label htmlFor="p-hours">from</label><input id="p-hours" value={hours} maxLength={18} onChange={(e) => setHours(e.target.value)} autoComplete="off" /></div>
        <label htmlFor="p-needs">We’re short of</label>
        <textarea id="p-needs" rows={3} value={needs} maxLength={110} onChange={(e) => setNeeds(e.target.value)} />
        <div className="paper-tabs" aria-hidden>{days.map((d) => <span key={d}><b>{title}</b></span>)}</div>
      </div>
      <div className="site" role="group" aria-label="The website made from the flyer">
        <div className="site-bar" aria-hidden><i /><i /><i /><span>{title.toLowerCase().replace(/[^a-z0-9]+/g, "") || "yourgroup"}.example</span></div>
        <div className="site-top"><p className="site-name">{title}</p><p>{at.place}</p></div>
        <div className="site-open"><p>Open</p><p className="site-day"><span key={day}>{day}</span></p><p className="site-hours"><span key={hours}>{hours || "…"}</span></p><p>{at.line}</p></div>
        <div className="site-needs">
          <p className="site-h">{at.low}</p>
          <ul>{list.map((x) => <li key={x}><label><input type="checkbox" checked={bring.includes(x)} onChange={(e) => setBring((b) => (e.target.checked ? [...b, x] : b.filter((y) => y !== x)))} /><span>{x}</span><em>{bring.includes(x) ? "Thank you" : at.offer}</em></label></li>)}</ul>
        </div>
        <div className="site-help"><p role="status">{helping ? `See you ${day}. (Not really. This one is made up.)` : `Two spare hours on ${day}?`}</p><button type="button" onClick={() => setHelping((h) => !h)}>{helping ? "Take me off" : "Put me down to help"}</button></div>
      </div>
      <p className="plain-note">{"All three groups are made up. On a real site, you’d change these from your own login, and we’d show you how."}</p>
    </section>
  );
}
