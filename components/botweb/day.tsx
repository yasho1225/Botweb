"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const steps = [
  { title: "You tell us", text: "Fill in the short form below. What you do, who it’s for, what you wish people knew. We aim to reply within two business days." },
  { title: "We plan it", text: "On a short call we agree on goals, pages and what success looks like. You leave with a timeline." },
  { title: "It takes shape", text: "We design and build where you can see it. You react early and often, so launch day holds no surprises." },
  { title: "It’s yours", text: "We aim to go live one to two weeks after the plan is agreed. Then we hand it over, train your team and stay on to help for a while." },
];

/** The process as a sundial. Scrolling moves the sun, and the shadow of the pin falls on the step you are reading. */
export function Day() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const items = [...el.querySelectorAll<HTMLElement>("li")], shadow = el.querySelector<SVGGElement>(".dial-shadow")!;
    const mm = gsap.matchMedia();
    mm.add({ wide: "(min-width: 900px) and (min-height: 600px)", still: "(prefers-reduced-motion: reduce)" }, (ctx) => {
      const { wide, still } = ctx.conditions as { wide: boolean; still: boolean };
      if (still) { items.forEach((x) => { x.dataset.on = ""; }); return; }
      const angles = [-67.5, -22.5, 22.5, 67.5];
      const turn = (p: number) => {
        const f = p * 3, i = Math.min(2, Math.floor(f)), t = gsap.parseEase("power2.inOut")(gsap.utils.clamp(0, 1, (f - i - 0.2) / 0.6));
        const a = angles[i] + (angles[i + 1] - angles[i]) * t, long = 1 + Math.abs(a) / 340;
        shadow.setAttribute("transform", `rotate(${a.toFixed(2)}) scale(1 ${long.toFixed(3)})`);
        const on = t > 0.5 ? i + 1 : i;
        items.forEach((x, k) => { if (k === on) x.dataset.on = ""; else delete x.dataset.on; });
      };
      turn(0);
      ScrollTrigger.create({ trigger: wide ? ".day-track" : ".day ol", start: wide ? "top top" : "top 62%", end: wide ? "bottom bottom" : "bottom 72%", scrub: true, onUpdate: (s) => turn(s.progress), onRefresh: (s) => turn(s.progress) });
      return () => items.forEach((x) => { delete x.dataset.on; });
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} className="day" id="how" aria-labelledby="day-title" data-tone="dark-on-light">
      <div className="day-track">
        <div className="day-pin">
          <h2 id="day-title">From hello to launch, in about four conversations.</h2>
          <svg className="dial" viewBox="-1000 -1000 2000 1010" aria-hidden>
            <path d="M-990 0A990 990 0 0 1 990 0Z" className="dial-face" />
            {Array.from({ length: 49 }, (_, i) => { const a = (Math.PI * i) / 48, big = i % 12 === 0, r = big ? 900 : i % 4 === 0 ? 940 : 958; return <line key={i} x1={Math.round(-Math.cos(a) * 976)} y1={Math.round(-Math.sin(a) * 976)} x2={Math.round(-Math.cos(a) * r)} y2={Math.round(-Math.sin(a) * r)} />; })}
            <g className="dial-shadow" transform="rotate(-67.5)"><path d="M-20 0L-205 -840Q0 -905 205 -840L20 0Z" /></g>
            <path className="dial-pin" d="M-46 6L-7 -128Q0 -142 7 -128L46 6Z" />
          </svg>
          <ol>{steps.map((s, i) => <li key={s.title} data-i={i}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        </div>
      </div>
    </section>
  );
}
