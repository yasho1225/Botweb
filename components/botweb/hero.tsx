"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { Magnet } from "@/components/react-bits/magnet";
import { type Part, tallParts, wideParts } from "./site-parts";
import { village } from "./village";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const wide = { dark: "/botweb/village-dark.webp", lit: "/botweb/village-lit.webp", crop: [0, 1], aspect: 16 / 9 } as const;
const tall = { dark: "/botweb/village-dark-tall.webp", lit: "/botweb/village-lit-tall.webp", crop: [740 / 2560, 1140 / 2560], aspect: 1140 / 1440 } as const;

/** Houses the pieces rise from, as places in the photograph. */
const houses: readonly (readonly [number, number])[] = [[0.36, 0.66], [0.62, 0.55], [0.47, 0.56], [0.71, 0.5], [0.3, 0.6], [0.55, 0.42], [0.42, 0.7], [0.66, 0.62], [0.52, 0.5], [0.58, 0.66]];
const DEEP = 3600, EYE = 1100; // how far down the village lies, and how far the viewer stands from the page, in pixels

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** The page the pieces land on: a dark bar, sheets of green, a shelf. x, y, width, height in percent. */
const sheets = {
  wide: [[0, 0, 100, 8, 1], [0, 7.8, 34, 34], [33.6, 7.8, 33.2, 34], [66.4, 7.8, 33.6, 34], [0, 41.4, 34, 33], [33.6, 41.4, 33.2, 33], [66.4, 41.4, 33.6, 33], [0, 74, 50.4, 25.6], [50, 74, 50, 25.6], [0, 99.2, 100, 0.8, 1]],
  tall: [[0, 0, 100, 10, 1], [0, 9.8, 50.4, 30], [50, 9.8, 50, 30], [0, 39.4, 50.4, 30], [50, 39.4, 50, 30], [0, 69, 50.4, 28.2], [50, 69, 50, 28.2], [0, 97, 100, 3, 1]],
};

function Site({ shape, parts }: { shape: "wide" | "tall"; parts: readonly Part[] }) {
  return (
    <div className={`vl-site vl-${shape}`}>
      {sheets[shape].map(([x, y, w, h, bar], i) => <i key={`s${i}`} data-sheet={bar ? "bar" : ""} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }} />)}
      {parts.map(([x, y, w, h, sw, sh, sx, sy], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, backgroundSize: `${sw}% ${sh}%`, backgroundPosition: `${sx}% ${sy}%` }} />)}
    </div>
  );
}

/** A village with its lights out. Scroll, and a website is put together above it, piece by piece, lands on the square, and every house lights up. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const pin = el.querySelector<HTMLElement>(".vl-pin")!, canvas = el.querySelector("canvas")!, copy = el.querySelector<HTMLElement>(".vl-copy")!, card = el.querySelector<HTMLElement>(".vl-card")!;
    const mm = gsap.matchMedia();

    mm.add({ motion: "(prefers-reduced-motion: no-preference)", upright: "(max-aspect-ratio: 1/1)", narrow: "(max-aspect-ratio: 4/5)" }, (context) => {
      const { motion, upright, narrow } = context.conditions!;
      // Browsers that can't tell CSS that scripts run keep the still version.
      if (!motion || getComputedStyle(pin).position !== "sticky") return;
      const place = village(canvas, narrow ? tall : wide, () => {
        el.dataset.ready = "";
        gsap.to(place!.scene, { wake: 1, duration: 1.8, ease: "power1.inOut", onUpdate: place!.ask });
      });
      if (!place) { el.dataset.flat = ""; return; }
      const { scene } = place;

      const site = el.querySelector<HTMLElement>(upright ? ".vl-tall" : ".vl-wide")!;
      const pieces = [...site.querySelectorAll<HTMLElement>("i")];
      let homes: { x: number; y: number }[] = [], middle = { x: 0, y: 0 };
      const measure = () => {
        middle = { x: site.offsetLeft + site.offsetWidth / 2, y: site.offsetTop + site.offsetHeight / 2 };
        homes = pieces.map((p) => ({ x: site.offsetLeft + p.offsetLeft + p.offsetWidth / 2 - middle.x, y: site.offsetTop + p.offsetTop + p.offsetHeight / 2 - middle.y }));
      };

      const build = { p: 0, fall: 0 };
      const spread = 0.58; // share of the build during which new pieces keep leaving the ground
      // The sheets start first, and the words and groceries leave the ground while the last sheets are still in the air.
      const bare = pieces.filter((p) => p.dataset.sheet !== undefined).length, rest = pieces.length - bare;
      const turn = pieces.map((_, i) => (i < bare ? (i / bare) * 0.5 : 0.14 + ((i - bare) / (rest - 1)) * 0.86));
      const draw = () => {
        const { p, fall } = build, reach = Math.min(pin.offsetWidth, 1100);
        pieces.forEach((piece, i) => {
          const t = clamp((p - turn[i] * spread) / (1 - spread));
          if (t >= 1) { piece.style.transform = "none"; piece.style.opacity = "1"; return; }
          if (t <= 0) { piece.style.opacity = "0"; return; }
          const e = ease(t), back = 1 - e, house = place.spot(...houses[i % houses.length]), k = (EYE + DEEP) / EYE;
          const from = { x: (house.x - middle.x) * k - homes[i].x, y: (house.y - middle.y) * k - homes[i].y };
          let x, y, z;
          if (i < bare) {
            // The sheets come straight up from the houses and overshoot a little.
            x = from.x * back + Math.sin(e * Math.PI) * (i % 2 ? 0.16 : -0.16) * reach;
            y = from.y * back - Math.sin(e * Math.PI) * 0.1 * reach;
            z = -DEEP * back + Math.sin(clamp(e * 1.15 - 0.15) * Math.PI) * 330;
          } else {
            // Everything else swings around the page, close past the viewer, and lands on it from the front.
            const side = (i % 2 ? 1 : -1) * site.offsetWidth * 0.62 - homes[i].x, bend = 2 * back * e;
            x = from.x * back * back + side * bend;
            y = from.y * back * back - 0.12 * reach * bend;
            z = -DEEP * back * back + 2100 * bend;
          }
          piece.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateX(${(1 - e) * (i % 3 ? 95 : -80)}deg) rotateY(${(1 - e) * (i % 2 ? -130 : 120)}deg) rotateZ(${(1 - e) * ((i * 47) % 70 - 35)}deg)`;
          piece.style.opacity = `${clamp(t * 9)}`;
        });
        // Then the whole page tips flat and drops onto the square.
        const f = fall * fall, to = place.spot(0.507, 0.62);
        site.style.transform = `perspective(${EYE}px) translate3d(${(to.x - middle.x) * f}px,${(to.y - middle.y) * f - Math.sin(fall * Math.PI) * 34}px,0) scale(${1 - 0.965 * f}) rotateX(${66 * Math.min(1, fall * 1.25)}deg)`;
        site.style.opacity = `${1 - clamp((fall - 0.93) / 0.07)}`;
        site.style.visibility = p > 0 && fall < 1 ? "visible" : "hidden";
      };
      measure(); draw();
      const watch = new ResizeObserver(() => { measure(); draw(); });
      watch.observe(pin);

      const both = () => { place.ask(); draw(); };
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.35 } })
        .to(copy, { y: -50, opacity: 0, duration: 0.1, ease: "power1.in" }, 0.01)
        .set(card, { pointerEvents: "none" }, 0.11)
        .to(build, { p: 1, duration: 0.52, onUpdate: draw }, 0.03)
        .to(scene, { lamp: 1, duration: 0.4, onUpdate: place.ask }, 0.12)
        .to(scene, { zoom: 1.1, duration: 0.64, ease: "sine.inOut", onUpdate: place.ask }, 0)
        .to(build, { fall: 1, duration: 0.15, onUpdate: both }, 0.59)
        .to(scene, { flash: 1, duration: 0.02, onUpdate: place.ask }, 0.73)
        .to(scene, { flash: 0, lamp: 0, duration: 0.1, ease: "power2.out", onUpdate: place.ask }, 0.75)
        .to(scene, { wave: 1, duration: 0.2, ease: "power1.out", onUpdate: place.ask }, 0.735)
        .to(scene, { zoom: 1.24, duration: 0.24, ease: "power2.out", onUpdate: place.ask }, 0.735)
        .fromTo(".vl-end", { visibility: "hidden" }, { visibility: "visible", duration: 0.001 }, 0.76)
        .fromTo(".vl-end > span", { yPercent: 112 }, { yPercent: 0, duration: 0.12, ease: "power3.out", stagger: 0.02 }, 0.76)
        .to({}, { duration: 0.06 }, 0.94);

      const local = (e: PointerEvent) => { const b = pin.getBoundingClientRect(); place.point(e.clientX - b.left, e.clientY - b.top); };
      const move = (e: PointerEvent) => { if (e.pointerType === "mouse") local(e); };
      pin.addEventListener("pointermove", move, { passive: true });
      pin.addEventListener("pointerdown", local, { passive: true });
      pin.addEventListener("pointerleave", place.leave);
      // The button leaves as the building starts, so tabbing back to it brings the first screen back.
      const back = () => { if (window.scrollY > innerHeight * 0.05) window.scrollTo({ top: 0, behavior: "instant" }); };
      card.addEventListener("focusin", back);

      return () => {
        place.stop(); watch.disconnect(); gsap.killTweensOf(scene);
        delete el.dataset.ready;
        pin.removeEventListener("pointermove", move);
        pin.removeEventListener("pointerdown", local);
        pin.removeEventListener("pointerleave", place.leave);
        card.removeEventListener("focusin", back);
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} className="vl" aria-labelledby="hero-title">
      <div className="vl-pin">
        <div className="vl-photo" role="img" aria-label="A seaside village at night, seen from above. As you scroll, a website for a food pantry is put together over the dark houses, lands on the village square, and every window lights up.">
          <picture><source media="(max-aspect-ratio: 4/5)" srcSet={tall.lit} /><img src={wide.lit} alt="" className="vl-lit" loading="lazy" /></picture>
          <picture><source media="(max-aspect-ratio: 4/5)" srcSet={tall.dark} /><img src={wide.dark} alt="" className="vl-dark" fetchPriority="high" /></picture>
          <canvas />
        </div>
        <div className="vl-stage" aria-hidden="true"><Site shape="wide" parts={wideParts} /><Site shape="tall" parts={tallParts} /></div>
        <p className="vl-end" aria-hidden="true"><span>You build</span><span>impact.</span></p>
        <div className="vl-copy">
          <h1 id="hero-title">We build websites. <span>You build impact.</span></h1>
          <div className="vl-card">
            <p>We’re student volunteers who build websites for nonprofits, school clubs and community groups.</p>
            <Magnet><a href="#contact" className="btn">Start a project</a></Magnet>
          </div>
        </div>
      </div>
    </section>
  );
}
