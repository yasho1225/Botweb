"use client";

import { useEffect, useRef, useState } from "react";
import { Lettering } from "./house";
import { place, Scene, shapes, Shot } from "./scene";

const parts = [
  { name: "Free.", text: "Your own design, simple to read and use on a phone or a laptop. We don’t charge for our work." },
  { name: "Online.", text: "We pay for hosting and a domain to get you launched. Before we start, we tell you how long that lasts and what it could cost afterward." },
  { name: "Helped.", text: "We stay on to help once you’re live, for as long as we agreed at the start." },
  { name: "Yours.", text: "At launch we hand over the files, accounts and documents, and show your team how to update the site." },
];

/** The four things that come with it. They stand on the left; on the right, whole, the place they make: with each one it gets further, from a sign to a frame, a building, and at last a light in the window. */
export function Get() {
  const section = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const r = section.current!.getBoundingClientRect(), h = innerHeight, pictures = section.current!.querySelector(".scene")!.getBoundingClientRect();
      // On a tall window the picture scrolls past, so it builds while it crosses the window.
      const read = innerWidth / innerHeight <= 0.95 ? (h * 0.72 - pictures.top) / (h * 0.55) : (h * 0.12 - r.top) / Math.max(1, (r.height - h) * 0.85);
      setStep(Math.min(3, Math.max(0, Math.floor(read * 4))));
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(look); };
    look();
    window.addEventListener("scroll", ask, { passive: true }); window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, []);
  return (
    <section id="get" ref={section} className="get" data-tone="dark" aria-labelledby="get-title">
      <div className="pin">
        <Scene>{parts.map((s, i) => <Shot key={s.name} name="get" part={i} on={i <= step} sizes="max(56vw, 125vh)" tallSizes="100vw" />)}
          {shapes.map((s) => <Lettering key={s} className={s} size={s === "wide" ? [2000, 1600] : [1080, 1080]} corners={place("get", s).spots![step < 3 ? "board" : "sign"] as number[][]} board={step < 3} name="Your group" lit={step === 3} />)}
        </Scene>
        <div className="get-sheet" data-tone="dark" data-ground>
          <h2 id="get-title">What’s yours when we’re done</h2>
          <ul>{parts.map((s, i) => <li key={s.name} data-on={i <= step || undefined}><h3>{s.name}</h3><p>{s.text}</p></li>)}</ul>
        </div>
      </div>
    </section>
  );
}
