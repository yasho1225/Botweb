"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const steps = [
  { title: "Tell us the story", text: "What you do, who it’s for and what you wish people knew. There’s no application and no commitment. We aim to reply within two business days.", art: <path d="M18 30C18 14 40 6 92 8c56 2 88 12 86 50-2 40-44 46-84 45L48 146l8-48C30 92 18 76 18 30Z" /> },
  { title: "Plan it together", text: "On a short intro call we agree on goals, scope and what success looks like. You get a timeline that fits.", art: <><path d="M14 18 182 8l6 132-166 8Z" /><g className="cut"><path d="m34 44 60-4 1 30-60 3Z" /><path d="m108 38 58-3 2 78-58 3Z" /><path d="m36 88 60-3 1 34-60 3Z" /></g></> },
  { title: "Watch it take shape", text: "We design and build with your feedback along the way, so nothing at launch is a surprise.", art: <><path d="M12 120 128 4l34 32L46 150l-38 4Z" /><path d="m136 2 12-10c10-6 34 14 28 26l-8 10Z" /></> },
  { title: "Take the keys", text: "Your site goes live. We aim for one to two weeks once the plan is agreed. Then we hand everything over, and stay on to help for a period we set with you at the start.", art: <><path d="M54 14c36-4 56 18 54 42l78 40-6 22-20-2-4 18-22-4-2-20-34-16c-14 16-34 20-52 12C8 90 6 20 54 14Z" /><circle className="cut" cx="48" cy="52" r="15" /></> },
];

/** One sheet, folded in four. Every step opens the next panel, so the plan is as long as what has been agreed so far. */
export function Process() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    const open = () => {
      const panels = gsap.utils.toArray<HTMLElement>(".fold > li", root.current!).slice(1);
      gsap.set(panels, { autoAlpha: 0 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.5 } });
      panels.forEach((p, i) => {
        // Each panel swings out from behind the one before it, so what has been read stays readable.
        tl.fromTo(p, { rotationY: 180, "--shade": 0.55 }, { rotationY: 0, "--shade": 0, duration: 1, ease: "power1.inOut" }, i * 1.35 + 0.25)
          .set(p, { autoAlpha: 1 }, i * 1.35 + 0.25);
      });
      tl.to({}, { duration: 0.7 });
    };
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 801px) and (min-height: 560px)", open);
    return () => mm.revert();
  }, { scope: root });
  return (
    <section id="process" className="process" ref={root} aria-labelledby="process-title">
      <div className="process-pin">
        <h2 id="process-title">It unfolds in four steps</h2>
        <ol className="fold">
          {steps.map((s, i) => (
            <li key={s.title}>
              <div className="face">
                <svg viewBox="0 0 200 160" aria-hidden>{s.art}</svg>
                <h3><span>{i + 1}</span>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <div className="back" aria-hidden />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
