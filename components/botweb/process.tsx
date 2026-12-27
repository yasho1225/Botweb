"use client";

import { useEffect, useRef, useState } from "react";
import { glide } from "@/components/shared/smooth-scroll";
import { Flyer } from "./flyer";

const steps = [
  { name: "You tell the story", text: "What you do, who it’s for and what you wish people knew. There’s no application and no commitment. We aim to reply within two business days." },
  { name: "We plan it together", text: "On a short intro call we agree on goals, scope and what success looks like. You get a timeline that fits." },
  { name: "It takes shape", text: "We design and build with your feedback along the way, so nothing at launch is a surprise." },
  { name: "It’s out in the world", text: "Your site goes live. We aim for one to two weeks once the plan is agreed. Then we hand everything over, and stay on to help for a period we set with you at the start." },
];

/** Four steps on one screen. The flyer is as far along on its way to a website as the step you are reading. */
export function Process() {
  const [step, setStep] = useState(0);
  const section = useRef<HTMLElement>(null);
  const held = useRef(false);
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const el = section.current;
      if (!el || held.current) return;
      const read = -el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight);
      setStep(Math.min(3, Math.max(0, Math.floor(read * 4.2))));
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(look); };
    look();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, []);
  // A step can be picked too. The words and the flyer answer at once, and the page follows to the moment that belongs to it.
  const go = (i: number) => {
    const el = section.current!, room = el.offsetHeight - innerHeight;
    const top = el.getBoundingClientRect().top + scrollY + room * ((i + 0.45) / 4.2), done = () => { held.current = false; };
    held.current = true; setStep(i);
    if (glide.current) glide.current.scrollTo(top, { duration: 0.55, easing: (t) => 1 - (1 - t) ** 4, force: true, onComplete: done });
    else { window.scrollTo({ top, behavior: "instant" }); requestAnimationFrame(done); }
  };
  // Scrolling by hand always wins over a step that was picked.
  useEffect(() => {
    const free = () => { held.current = false; };
    window.addEventListener("wheel", free, { passive: true }); window.addEventListener("touchmove", free, { passive: true });
    return () => { window.removeEventListener("wheel", free); window.removeEventListener("touchmove", free); };
  }, []);
  return (
    <section id="process" ref={section} className="build" data-cover data-tone="light" aria-labelledby="process-title">
      <div className="pin">
        <h2 id="process-title">From a flyer to a website in four steps</h2>
        <ol>
          {steps.map((s, i) => (
            <li key={s.name} data-on={i === step || undefined} data-done={i < step || undefined}>
              <button type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined}><span>{i + 1}</span> {s.name}</button>
              <div><p>{s.text}</p></div>
            </li>
          ))}
        </ol>
        <div className="show">
          <Flyer step={step} />
          <p className="fine">We made up Elm Street Pantry. <a href="/examples/elm-street-pantry">Open its finished website</a></p>
        </div>
      </div>
    </section>
  );
}
