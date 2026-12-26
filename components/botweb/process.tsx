"use client";

import { useEffect, useState } from "react";
import { glide } from "@/components/shared/smooth-scroll";
import { townLink } from "./town-link";

const steps = [
  { name: "Tell us the story", text: "What you do, who it’s for and what you wish people knew. There’s no application and no commitment. We aim to reply within two business days." },
  { name: "Plan it together", text: "On a short intro call we agree on goals, scope and what success looks like. You get a timeline that fits." },
  { name: "Watch it take shape", text: "We design and build with your feedback along the way, so nothing at launch is a surprise." },
  { name: "Take the keys", text: "Your site goes live. We aim for one to two weeks once the plan is agreed. Then we hand everything over, and stay on to help for a period we set with you at the start." },
];

/** Four steps on one screen. The house in the town is as far along as the step you are reading. */
export function Process() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    townLink.onStep = setStep;
    return () => { townLink.onStep = () => {}; };
  }, []);
  // A step can be picked too. The words and the house answer at once, and the page follows to the moment that belongs to it.
  const go = (i: number) => {
    const el = document.getElementById("process")!, room = el.offsetHeight - innerHeight;
    const top = el.getBoundingClientRect().top + scrollY + room * ((i + 0.45) / 4.2), done = () => townLink.hold(null);
    townLink.hold(i); setStep(i);
    if (glide.current) glide.current.scrollTo(top, { duration: 0.55, easing: (t) => 1 - (1 - t) ** 4, force: true, onComplete: done });
    else { window.scrollTo({ top, behavior: "instant" }); requestAnimationFrame(done); }
  };
  return (
    <section id="process" className="stop build" data-stop="build" aria-labelledby="process-title">
      <div className="pin">
        <h2 id="process-title">From a story to a front door</h2>
        <ol data-tone="light" data-tall>
          {steps.map((s, i) => (
            <li key={s.name} data-on={i === step || undefined} data-done={i < step || undefined}>
              <button type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined}><span>{i + 1}</span> {s.name}</button>
              <div><p>{s.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
