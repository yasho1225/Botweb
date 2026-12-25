"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const say = "We’re students who like making websites, and we wanted the practice to do some good where we live. So we build them for groups who’d rather spend their money on the work itself.";

/** Late sun through a window crosses the wall as you read, and the words in it change color. */
export function About() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => { gsap.fromTo(".about-sun", { "--at": "-28%" }, { "--at": "66%", ease: "none", scrollTrigger: { trigger: ".about-say", start: "top 85%", end: "center 45%", scrub: 0.6 } }); });
    return () => mm.revert();
  }, { scope: root });
  return (
    <section ref={root} className="about" id="about" aria-labelledby="about-title" data-tone="light-on-dark">
      <h2 id="about-title">Who’s behind it</h2>
      <div className="about-say"><p>{say}</p><div className="about-sun" aria-hidden><p>{say}</p></div></div>
      <div className="about-notes">
        <p>Everyone at BotWeb is a volunteer. Nobody is paid, nobody is selling you an upgrade, and the only thing we ask in return is that you keep talking to us while we build.</p>
        <p>You don’t have to take our word for it. Before any work starts, we agree with you on the pages, the dates, how long we cover hosting and how long we stay on to help.</p>
        <p>Meet us on a call before you agree to anything, or look us up first on <a href="https://www.instagram.com/botweb.development/" rel="noopener">Instagram</a> and <a href="https://www.linkedin.com/company/botweb/" rel="noopener">LinkedIn</a>.</p>
      </div>
    </section>
  );
}
