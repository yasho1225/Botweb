"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const statement =
  "The groups holding a neighborhood together are often the hardest to find online. BotWeb exists to fix that. We are students, we volunteer, and missions that matter deserve a clear home on the web.";

const promises = [
  { word: "Free.", text: "No setup, hosting or domain fees, and no invoice later. We design and code your site like a real product, and we cover the cost." },
  { word: "Answered.", text: "Every site comes with a custom AI chatbot that answers visitors’ questions and points them to the right page, day or night, with no extra staff." },
  { word: "Yours.", text: "At launch we hand over every asset, account and document, and train your team to run it. You own the site completely." },
];

export function Mission() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".statement [aria-hidden] span", { color: "#717377" }, { color: "#000", stagger: 0.5, ease: "none", scrollTrigger: { trigger: ".statement", start: "top 78%", end: "bottom 45%", scrub: true } });
        gsap.utils.toArray<HTMLElement>(".promise h3").forEach((h) => {
          gsap.fromTo(h, { xPercent: -14 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: h, start: "top bottom", end: "top 45%", scrub: true } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section id="mission" ref={root} className="mission" aria-labelledby="mission-title">
      <h2 id="mission-title" className="sr-only">What BotWeb does and why</h2>
      <p className="statement">
        <span className="sr-only">{statement}</span>
        <span aria-hidden>{statement.split(" ").map((w, i) => <span key={i}>{w} </span>)}</span>
      </p>
      <div className="promises">
        {promises.map((p) => (
          <div className="promise" key={p.word}>
            <h3>{p.word}</h3>
            <p>{p.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
