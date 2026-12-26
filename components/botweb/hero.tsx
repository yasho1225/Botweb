"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { showcaseFonts } from "@/app/fonts";
import { setGroupName, useGroupName } from "@/lib/group-name";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const voices = [
  { id: "pantry", name: "Elm Street Pantry", image: "/pantry/lamp.webp", nav: ["Visit", "Give", "Help out"], button: "Plan a visit" },
  { id: "wild", name: "Wild Signal", image: "/wild-signal/whale.webp", nav: ["Animals", "Listen", "Pledge"], button: "Hear them" },
  { id: "form", name: "Form / Field", image: "/form-field/long-sky.webp", nav: ["Projects", "Studio"], button: "See the work" },
  { id: "outpace", name: "Outpace", image: "/outpace/dawn-road.webp", nav: ["Shoes", "Routes", "Bag"], button: "Find your pace" },
  { id: "afterlight", name: "Afterlight", image: "/afterlight/threads.webp", nav: ["Rooms", "Visit"], button: "Plan a night" },
];
const LAST = voices.length - 1;

/** The scroll, in hundredths of a window: each voice rests, the next one rises over it, then the page shrinks into a browser. */
const REST = 16, RISE = 50, SHRINK = 70, HOLD = 50;
const TURN = LAST * (REST + RISE) + REST;
const TOTAL = TURN + SHRINK + HOLD;
/** The same condition as in botweb.css. Everyone else gets the still version. */
const MOVES = "(prefers-reduced-motion: no-preference) and (min-height: 521px)";

const clamp = gsap.utils.clamp(0, 1);
const at = (units: number) => { let v = 0; for (let i = 0; i < LAST; i++) v += clamp((units - i * (REST + RISE) - REST) / RISE); return v; };

/** Sets a name as large as its box allows, whatever its length. */
function fit(el: HTMLElement) {
  const box = el.parentElement!;
  const style = getComputedStyle(box);
  const w = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), h = box.clientHeight * 0.52;
  let low = 14, high = Math.min(w * 0.2, h);
  for (let i = 0; i < 9; i++) {
    const size = (low + high) / 2;
    el.style.fontSize = `${size}px`;
    if (el.scrollWidth <= w + 1 && el.offsetHeight <= h) low = size; else high = size;
  }
  el.style.fontSize = `${low}px`;
}

/**
 * Four words in five voices. The words never move: each example site rises over the last one,
 * so its edge passes through the same sentence set in another typeface. Then the page turns out
 * to be a website, and the visitor can put their own name on it.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const choose = useRef<(i: number) => void>(() => {});
  const go = useRef<(i: number) => void>(() => {});
  const name = useGroupName();
  const shown = name.trim();

  useGSAP(() => {
    const el = root.current!;
    const get = (s: string) => el.querySelector<HTMLElement>(s)!;
    const pin = get(".v-pin"), world = get(".v-world"), bar = get(".v-bar"), panel = get(".v-try"), slot = get(".v-slot");
    const layers = [...el.querySelectorAll<HTMLElement>(".v-layer")];
    const cut = (layer: HTMLElement, hidden: number) => { layer.style.clipPath = hidden <= 0 ? "none" : `inset(${(hidden * 100).toFixed(2)}% 0 0 0)`; };
    const stack = (top: number | null) => layers.forEach((l, i) => { l.style.zIndex = String(i === top ? 10 : i); });
    let top = 0;

    // A chosen voice rises over the others, the same way they do on scroll.
    const raise = (i: number, seconds: number) => {
      if (i === top) return;
      const under = layers[top];
      layers.forEach((l) => gsap.killTweensOf(l));
      stack(i);
      under.style.zIndex = "9";
      cut(under, 0);
      top = i;
      setCurrent(i);
      if (!seconds) return cut(layers[i], 0);
      gsap.fromTo(layers[i], { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: seconds, ease: "power3.inOut" });
    };

    const mm = gsap.matchMedia();
    mm.add({ moves: MOVES, still: `not all and ${MOVES}` }, () => {
      // Browsers that can't tell CSS that scripts run keep the still version too.
      if (!window.matchMedia(MOVES).matches || getComputedStyle(pin).position !== "sticky") {
        layers.forEach((l, i) => cut(l, i === top ? 0 : 1));
        choose.current = go.current = (i) => raise(i, 0);
        return;
      }

      let to = { x: 0, y: 0, s: 1 }, picked = false;
      const measure = () => {
        const s = Math.min(slot.offsetWidth / world.offsetWidth, slot.offsetHeight / world.offsetHeight);
        const left = panel.offsetLeft + slot.offsetLeft, up = panel.offsetTop + slot.offsetTop;
        to = { s, x: left + (slot.offsetWidth - world.offsetWidth * s) / 2 - world.offsetLeft, y: up + (slot.offsetHeight - world.offsetHeight * s) / 2 - world.offsetTop };
        world.style.setProperty("--s", String(s));
      };
      const paint = (progress: number) => {
        const units = progress * TOTAL, v = at(units), shrink = clamp((units - TURN) / SHRINK);
        if (shrink > 0.5 || (picked && shrink > 0)) {
          // Scrolling no longer turns the pages here, so a choice stays until the visitor goes back up.
          if (!picked) { layers.forEach((l) => cut(l, 0)); top = LAST; setCurrent(LAST); }
        } else {
          if (picked) { picked = false; layers.forEach((l) => gsap.killTweensOf(l)); stack(null); }
          layers.forEach((l, i) => cut(l, 1 - clamp(v - i + 1)));
          top = Math.round(v);
          setCurrent(top);
        }
        const e = gsap.parseEase("power2.inOut")(shrink);
        world.style.transform = `translate(${to.x * e}px, ${to.y * e}px) scale(${1 + (to.s - 1) * e})`;
        world.style.setProperty("--chrome", String(clamp(shrink * 2 - 1)));
        bar.style.opacity = String(1 - clamp(shrink * 4));
        bar.style.pointerEvents = shrink > 0.1 ? "none" : "";
        panel.style.opacity = String(clamp(shrink * 2.5 - 1.5));
        panel.style.pointerEvents = shrink > 0.8 ? "auto" : "none";
      };
      const trigger = ScrollTrigger.create({
        trigger: el, start: "top top", end: "bottom bottom",
        onRefresh: (self) => { measure(); paint(self.progress); },
        onUpdate: (self) => paint(self.progress),
      });
      measure();
      paint(trigger.progress);

      const scrollTo = (units: number, behavior: ScrollBehavior) => window.scrollTo({ top: trigger.start + (units / TOTAL) * (trigger.end - trigger.start), behavior });
      go.current = (i) => scrollTo(i === 0 ? 0 : i * (REST + RISE) + REST / 2, "smooth");
      choose.current = (i) => { picked = true; raise(i, 0.6); };
      // Tabbing between the two sets of controls moves the scene to where each one can be seen.
      const toStart = () => { if (trigger.progress * TOTAL > TURN) scrollTo(TURN - REST / 2, "instant"); };
      const toTry = () => { if (trigger.progress * TOTAL < TURN + SHRINK) scrollTo(TURN + SHRINK + HOLD / 3, "instant"); };
      bar.addEventListener("focusin", toStart);
      panel.addEventListener("focusin", toTry);
      return () => {
        bar.removeEventListener("focusin", toStart);
        panel.removeEventListener("focusin", toTry);
        [world, bar, panel].forEach((x) => x.removeAttribute("style"));
        stack(null);
      };
    });
    return () => mm.revert();
  }, { scope: root });

  // Names come in every length. The four opening words are sized in CSS, so they are right before any script runs.
  useEffect(() => {
    const words = [...root.current!.querySelectorAll<HTMLElement>(".v-words")];
    if (!shown) { words.forEach((w) => { w.style.fontSize = ""; }); return; }
    const all = () => words.forEach(fit);
    all();
    window.addEventListener("resize", all);
    document.fonts.addEventListener("loadingdone", all);
    return () => { window.removeEventListener("resize", all); document.fonts.removeEventListener("loadingdone", all); };
  }, [shown]);

  return (
    <section ref={root} className={`voices ${showcaseFonts}`} aria-labelledby="hero-title">
      <div className="v-pin">
        <h1 id="hero-title" className="sr-only">Good causes. Loud websites.</h1>
        <div className="v-world" aria-hidden>
          <div className="v-tab"><i /><i /><i /><span>{shown || "Your group"}</span></div>
          <div className="v-page">
            {voices.map((v, i) => (
              <div key={v.id} className={`v-layer v-${v.id}`} style={i ? { clipPath: "inset(100% 0 0 0)" } : undefined}>
                <Image src={v.image} alt="" fill sizes="(max-aspect-ratio: 1/1) 190vw, 100vw" priority={i === 0} loading={i ? "eager" : undefined} />
                <div className="v-copy">
                  <p className="v-words" data-named={shown ? "" : undefined}>{shown || <>Good causes.<br />Loud websites.</>}</p>
                </div>
                <div className="v-nav">{v.nav.map((n) => <span key={n}>{n}</span>)}</div>
                <span className="v-btn">{v.button}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="v-bar">
          <p className="v-lead">We’re student volunteers. We design and build websites for nonprofits, school clubs and community groups.</p>
          <div className="v-names" role="group" aria-label="The same words in the style of five example sites">
            <p>Same words, five of our example sites:</p>
            <div>{voices.map((v, i) => <button key={v.id} type="button" aria-pressed={current === i} onClick={() => go.current(i)}>{v.name}</button>)}</div>
          </div>
        </div>

        <div className="v-try">
          <div className="v-panel">
            <h2>Now put your name on it.</h2>
            <label>Your group’s name<input value={name} maxLength={48} onChange={(e) => setGroupName(e.target.value)} placeholder="Type it here" autoComplete="organization" enterKeyHint="done" onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} /></label>
            <fieldset>
              <legend>In the style of</legend>
              <div>{voices.map((v, i) => <label key={v.id}><input type="radio" name="voice" checked={current === i} onChange={() => choose.current(i)} /><span>{v.name}</span></label>)}</div>
            </fieldset>
            <a href="#contact" className="btn">Start a project</a>
            <p className="v-fine">Your real site gets a look of its own.</p>
          </div>
          <div className="v-slot" />
        </div>
      </div>
    </section>
  );
}
