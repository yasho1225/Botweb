"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** The everyday case. A made-up pantry's flyer and its website, side by side: type on the paper and the page keeps up. */
export function Flyer() {
  const root = useRef<HTMLElement>(null);
  const [name, setName] = useState("Elm Street Pantry"), [day, setDay] = useState("Tuesday"), [hours, setHours] = useState("4 to 7 pm"), [needs, setNeeds] = useState("Canned tomatoes, diapers, cooking oil, pasta");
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
      </div>
      <div className="paper">
        <label className="paper-name"><span className="sr-only">Name on the flyer</span><span className="paper-grow" aria-hidden style={{ fontSize: name.length > 44 ? "0.68em" : name.length > 26 ? "0.8em" : undefined }}>{name || " "}</span><textarea rows={1} value={name} maxLength={80} style={{ fontSize: name.length > 44 ? "0.68em" : name.length > 26 ? "0.8em" : undefined }} onChange={(e) => setName(e.target.value.replace(/\n/g, " "))} /></label>
        <div className="paper-row"><label htmlFor="p-day">Open every</label><select id="p-day" value={day} onChange={(e) => setDay(e.target.value)}>{days.map((d) => <option key={d}>{d}</option>)}</select></div>
        <div className="paper-row"><label htmlFor="p-hours">from</label><input id="p-hours" value={hours} maxLength={18} onChange={(e) => setHours(e.target.value)} autoComplete="off" /></div>
        <label htmlFor="p-needs">We’re short of</label>
        <textarea id="p-needs" rows={3} value={needs} maxLength={90} onChange={(e) => setNeeds(e.target.value)} />
        <div className="paper-tabs" aria-hidden>{days.map((d) => <span key={d}><b>{title}</b></span>)}</div>
      </div>
      <div className="site" role="group" aria-label="The website made from the flyer">
        <div className="site-bar" aria-hidden><i /><i /><i /><span>{title.toLowerCase().replace(/[^a-z0-9]+/g, "") || "yourgroup"}.example</span></div>
        <div className="site-top"><p className="site-name">{title}</p><p>In the hall behind the library</p></div>
        <div className="site-open"><p>Open</p><p className="site-day"><span key={day}>{day}</span></p><p className="site-hours"><span key={hours}>{hours || "…"}</span></p><p>Walk in. Take what you need. You don’t have to explain.</p></div>
        <div className="site-needs">
          <p className="site-h">Running low</p>
          <ul>{list.map((x) => <li key={x}><label><input type="checkbox" checked={bring.includes(x)} onChange={(e) => setBring((b) => (e.target.checked ? [...b, x] : b.filter((y) => y !== x)))} /><span>{x}</span><em>{bring.includes(x) ? "Thank you" : "I’ll bring it"}</em></label></li>)}</ul>
        </div>
        <div className="site-help"><p role="status">{helping ? `See you ${day}. (Not really. This one is made up.)` : `Two spare hours on ${day}?`}</p><button type="button" onClick={() => setHelping((h) => !h)}>{helping ? "Take me off" : "Put me down to help"}</button></div>
      </div>
      <p className="plain-note">{"This pantry is made up. On a real site, you’d change these from your own login, and we’d show you how."}</p>
    </section>
  );
}
