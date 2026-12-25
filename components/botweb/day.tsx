"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const steps = [
  { title: "You tell us", text: "Fill in the short form below. What you do, who it’s for, what you wish people knew. We aim to reply within two business days." },
  { title: "We plan it", text: "On a short call we agree on goals, pages and what success looks like. You leave with a timeline." },
  { title: "It takes shape", text: "We design and build where you can see it. You tell us what’s wrong while it’s still easy to change." },
  { title: "It’s yours", text: "We aim to go live one to two weeks after the plan is agreed. Then we hand it over, train your team and stay on to help for a while." },
];

/** The process as a sundial. Scrolling moves the sun, and its light falls on the step you are reading. */
export function Day() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const items = [...el.querySelectorAll<HTMLElement>("li")], shadow = el.querySelector<SVGGElement>(".dial-shadow")!, cast = el.querySelector<SVGPathElement>(".dial-cast")!;
    const mm = gsap.matchMedia();
    mm.add({ wide: "(min-width: 900px) and (min-height: 600px)", still: "(prefers-reduced-motion: reduce)", any: "(min-width: 0px)" }, (ctx) => {
      const { wide, still } = ctx.conditions as { wide: boolean; still: boolean };
      if (still) { items.forEach((x) => { x.dataset.on = ""; }); return; }
      const angles = [-67.5, -22.5, 22.5, 67.5];
      const turn = (p: number) => {
        const f = p * 3, i = Math.min(2, Math.floor(f)), t = gsap.parseEase("power2.inOut")(gsap.utils.clamp(0, 1, (f - i - 0.2) / 0.6));
        const a = angles[i] + (angles[i + 1] - angles[i]) * t;
        shadow.setAttribute("transform", `rotate(${a.toFixed(2)})`);
        // Low sun throws a long shadow, noon a short one.
        cast.setAttribute("transform", `scale(1 ${(0.72 + Math.abs(a) / 150).toFixed(3)})`);
        const on = t > 0.5 ? i + 1 : i;
        items.forEach((x, k) => { if (k === on) x.dataset.on = ""; else delete x.dataset.on; });
      };
      // On phones the steps scroll past the dial, so the light goes to whichever is in the reading zone below it.
      const read = () => { const y = innerHeight * 0.68, mid = items.map((x) => { const b = x.getBoundingClientRect(); return b.top + b.height / 2; }); let i = 0; while (i < 2 && mid[i + 1] < y) i++; return (i + gsap.utils.clamp(0, 1, (y - mid[i]) / (mid[i + 1] - mid[i]))) / 3; };
      const go = (s: ScrollTrigger) => turn(wide ? s.progress : read());
      turn(0);
      ScrollTrigger.create({ trigger: wide ? ".day-track" : ".day ol", start: wide ? "top top" : "top bottom", end: wide ? "bottom bottom" : "bottom top", scrub: true, onUpdate: go, onRefresh: go });
      return () => items.forEach((x) => { delete x.dataset.on; });
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} className="day" id="how" aria-labelledby="day-title" data-tone="dark-on-light">
      <div className="day-track">
        <div className="day-pin">
          <h2 id="day-title">What happens after you write to us.</h2>
          <svg className="dial" viewBox="-1000 -1000 2000 1010" aria-hidden>
            <path d="M-990 0A990 990 0 0 1 990 0Z" className="dial-face" />
            <g className="dial-shadow" transform="rotate(-67.5)"><path d="M0 0L-379 -915A990 990 0 0 1 379 -915Z" /><path className="dial-cast" d="M-34 0L-9 -330Q0 -345 9 -330L34 0Z" /></g>
            {[-45, 0, 45].map((a) => <line key={a} x1="0" y1="-930" x2="0" y2="-1000" transform={`rotate(${a})`} />)}
            <path className="dial-pin" d="M-46 6L-7 -128Q0 -142 7 -128L46 6Z" />
          </svg>
          <ol>{steps.map((s, i) => <li key={s.title} data-i={i}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        </div>
      </div>
    </section>
  );
}
