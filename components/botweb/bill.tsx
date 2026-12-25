"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const lines = [
  ["A call to plan it together", "Your goals, your pages, a timeline that fits."],
  ["Design", "Drawn for your group alone, never a template."],
  ["Building it", "For phones and laptops, and for every kind of reader."],
  ["Domain and hosting to launch", "We cover both to get you live."],
  ["Training your team", "So changing the opening hours never needs us."],
  ["Handover", "You own the files, the accounts and the instructions."],
  ["After launch", "Hosting and the domain may cost you something later. You’ll hear the figure before we start.", "$?"],
];

const DOLLAR = "M328 336Q378 308 408 286Q438 265 459 234Q480 204 480 164Q480 121 455 82Q430 43 382 17Q335 -9 272 -14V-133H230V-15Q74 -8 8 125L118 190Q157 117 215 26H217Q259 26 288 52Q317 78 317 112Q317 145 289 170Q261 195 201 230Q150 260 118 283Q87 306 65 340Q43 373 43 417Q43 482 95 530Q147 578 230 588V703H272V591Q346 591 396 563Q446 535 481 484L379 413Q363 435 318 498Q285 545 276 556Q238 553 216 531Q195 509 195 475Q195 445 213 421Q231 397 257 379Q283 361 328 336Z";
const HOLE = "M437 105Q453 196 453 251Q453 409 376 484Q299 558 165 565Q149 474 149 419Q149 261 226 186Q303 112 437 105Z";
const ZERO = "M580 372Q580 291 560 218Q541 146 501 93Q463 42 406 14Q349 -15 275 -15Q205 -15 147 23Q89 61 56 132Q22 203 22 298Q22 379 42 452Q61 524 101 577Q139 628 196 656Q253 685 327 685Q397 685 455 647Q513 609 546 538Q580 467 580 372Z" + HOLE;

/** The offer, written as the bill it isn't. The zero at the bottom is the way into the work. */
export function Bill() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const el = root.current!;
      el.querySelectorAll<HTMLElement>(".bill-line").forEach((row) => {
        gsap.timeline({ scrollTrigger: { trigger: row, start: "top 88%", end: "top 58%", scrub: 0.5 }, defaults: { ease: "none" } })
          .fromTo(row.querySelector(".bill-rule"), { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
          .fromTo(row.querySelector(".bill-0 span"), { yPercent: 110, rotate: 9 }, { yPercent: 0, rotate: 0, duration: 0.6, ease: "power2.out" }, 0.4);
      });
      // The heading waits on the wall and appears once the light has reached it.
      const hold = (s: ScrollTrigger) => { el.style.pointerEvents = s.progress < 0.6 ? "none" : ""; };
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom bottom", scrub: true, onUpdate: hold, onRefresh: hold } })
        .fromTo(".bill-top, .bill-lines", { opacity: 0 }, { opacity: 1, duration: 0.24 }, 0.62).set({}, {}, 1);
      // Fly through the zero. The paths are redrawn at every size, so the edge stays sharp all the way in.
      const zoom = el.querySelector<SVGGElement>(".sum-zoom")!, svg = el.querySelector<SVGSVGElement>(".sum svg")!;
      const at = { z: 0 };
      const draw = () => {
        const b = svg.getBoundingClientRect(), unit = Math.min(b.width / 1120, b.height / 900), cover = (Math.hypot(b.width, b.height) / unit) / 215;
        const k = Math.exp(Math.log(cover) * at.z), p = gsap.utils.clamp(0, 1, at.z * 1.25);
        // The eye of the zero drifts to the center of the window while it grows.
        const cx = 787, cy = -335, x = cx + (560 - cx) * p, y = cy + (-335 - cy) * p;
        zoom.setAttribute("transform", `translate(${x} ${y}) scale(${k}) translate(${-cx} ${-cy})`);
      };
      gsap.timeline({ scrollTrigger: { trigger: ".sum", start: "top top", end: "bottom bottom", scrub: 0.3, invalidateOnRefresh: true, onRefresh: draw } })
        .to(at, { z: 1, ease: "power1.in", duration: 1, onUpdate: draw }, 0.08)
        .fromTo(".plain-say, .site", { opacity: 0 }, { opacity: 1, ease: "none", duration: 0.14 }, 0.96)
        .to({}, { duration: 0.35 });
    });
    return () => mm.revert();
  });

  return (
    <section ref={root} className="bill" id="cost" aria-labelledby="cost-title" data-tone="dark-on-light">
      <div className="bill-top">
        <h2 id="cost-title">Here is the whole bill.</h2>
        <p>A clear website shouldn’t depend on having a budget for one. If your group does some good where you live, this is what working with us costs.</p>
      </div>
      <ul className="bill-lines">
        {lines.map(([what, why, cost = "$0"]) => (
          <li className="bill-line" key={what}>
            <h3>{what}</h3>
            <p>{why}</p>
            <span className="bill-0"><span>{cost}</span></span>
            <i className="bill-rule" aria-hidden />
          </li>
        ))}
      </ul>
      <div className="sum">
        <div className="sum-pin">
          <svg viewBox="0 -785 1120 900" role="img" aria-label="Our price: zero dollars">
            <g className="sum-zoom"><path d={DOLLAR} transform="translate(0 0) scale(1 -1)" /><g transform="translate(486 0) scale(1 -1)"><path d={ZERO} fillRule="evenodd" /><path d={HOLE} className="sum-hole" /></g></g>
          </svg>
        </div>
      </div>
    </section>
  );
}
