"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const statement =
  "You run the food pantry, the shelter, the school club. The people who need you are searching online. We’re students who can build, so we volunteer to make the website that leads them to you.";

const promises = [
  { word: "Found.", text: "A clear website that says who you are, what you do and how to join in." },
  { word: "Easy.", text: "Simple to read and use, on a phone or a laptop, for every kind of reader." },
  { word: "Yours.", text: "At launch we hand over the files, accounts and documents, and train your team to run the site. We don’t charge for our work, and we cover hosting and domain costs to get you launched." },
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
