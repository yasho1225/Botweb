"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Notices made up for this wall, one for each kind of group BotWeb builds for. Positions are the middle of each sheet, in % of the wall. */
const notices = [
  { id: "robot", for: "School clubs", big: "Robots!", small: "Room 204, Tuesdays after the last bell. No experience, no soldering iron needed.", x: 13, y: 30, r: -5, c: "blue" },
  { id: "soup", for: "Food banks", big: "Soup is on", small: "Every Sunday from 5. Bring a bowl or borrow one of ours.", x: 31, y: 66, r: 3, c: "white" },
  { id: "beds", for: "Shelters", big: "A warm bed tonight", small: "Doors open at 7. Dogs are welcome too.", x: 72, y: 27, r: 4, c: "orange" },
  { id: "dig", for: "Community groups", big: "Dig with us", small: "The lot on 9th is a garden now. Saturday mornings. We have spare gloves.", x: 89, y: 61, r: -4, c: "white" },
  { id: "read", for: "Nonprofits", big: "Read to a kid for 20 minutes", small: "Thursdays at the library. They pick the book.", x: 71.5, y: 72, r: -2, c: "gold" },
  { id: "choir", for: "School clubs", big: "Altos wanted", small: "Also tenors. Honestly, anyone.", x: 32, y: 21, r: 6, c: "gold" },
  { id: "bike", for: "Community groups", big: "Fix your bike, free", small: "First Saturday, behind the firehouse.", x: 10, y: 76, r: 5, c: "pink" },
  { id: "cat", for: "Shelters", big: "Meet Gerald", small: "Eleven pounds of opinions. Looking for a sofa.", x: 90, y: 22, r: -6, c: "white" },
];

function Coat() {
  return (
    <svg viewBox="0 0 200 220" aria-hidden className="coat">
      <path d="M72 18 100 34l28-16 34 22 26 92-30 8-12-46 8 118H46l8-118-12 46-30-8L38 40Z" fill="currentColor" />
      <path d="M100 34v178M72 18l16 40 12-24 12 24 16-40" fill="none" stroke="var(--sheet)" strokeWidth="5" />
      <g fill="var(--sheet)"><circle cx="112" cy="92" r="5" /><circle cx="112" cy="126" r="5" /><circle cx="112" cy="160" r="5" /></g>
    </svg>
  );
}

/** Flyers come down, websites stay up: the reason BotWeb exists, acted out on the wall. */
export function Community() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const el = root.current!, stay = el.querySelector<HTMLElement>(".stay")!;
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } });
      gsap.utils.toArray<HTMLElement>(".notice", el).forEach((n, i) => {
        const at = 0.6 + i * 0.32, way = i % 2 ? 1 : -1;
        // One staple gives first, the sheet hangs from the other, and then it goes.
        tl.to(n, { rotation: `+=${way * 21}`, transformOrigin: way > 0 ? "6% 4%" : "94% 4%", duration: 0.28, ease: "back.out(2.4)" }, at)
          .to(n, { y: () => innerHeight * 1.25, rotation: `+=${way * 34}`, rotationX: 50, duration: 0.7, ease: "power2.in" }, at + 0.34);
      });
      tl.to(".say-down", { yPercent: 40, autoAlpha: 0, duration: 0.25 }, 3.35)
        .fromTo(stay, { "--m": 0 }, { "--m": 1, duration: 1.1, ease: "power2.inOut" }, 3.3)
        .fromTo(".say-up", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 4.1)
        .to({}, { duration: 0.9 });
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section id="mission" className="wall-scene" ref={root} aria-labelledby="mission-title">
      <div className="wall-pin">
        <ul className="notices" aria-label="The kinds of groups we build for, as notices we made up">
          {notices.map((n) => (
            <li key={n.id} className={`notice n-${n.id}`} data-c={n.c} style={{ "--x": n.x, "--y": n.y, "--r": `${n.r}deg` } as React.CSSProperties}>
              <b>{n.big}</b><span>{n.small}</span><i>{n.for}</i>
            </li>
          ))}
        </ul>
        <div className="stay" role="img" aria-label="A flyer for a made-up coat drive, which turns into that group’s website.">
          <div className="stay-bar"><span>secondcoat.example</span></div>
          <div className="stay-menu"><span>Find a coat</span><span>Give one</span><span>Say hello</span></div>
          <p className="stay-title">Free winter coats</p>
          <Coat />
          <p className="stay-text">Saturdays 10 to 2, in the church hall on Vine Street. Take the one that fits.</p>
          <span className="stay-btn">Find your size</span>
        </div>
        <div className="say">
          <h2 id="mission-title"><span className="say-down">Flyers come down.</span> <span className="say-up">Websites stay up.</span></h2>
          <p className="say-up">Someone nearby is searching for exactly what your group does. We build the website they find.</p>
        </div>
      </div>
    </section>
  );
}
