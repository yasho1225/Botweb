"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { ArtImage } from "@/components/shared/art-image";
import { useReduced } from "@/components/shared/use-media";
import { watches } from "./data";
import { Score } from "./score";
import { capital, counts, minuteWord, say, word } from "./strike";
import { now, useStrike } from "./use-strike";

gsap.registerPlugin(useGSAP, ScrollTrigger);
const WHY = "In the dark a dial is no use. That is why the first repeaters were made, in London in the 1680s.";
const times = (n: number, one: string, many: string) => `${word(n)} ${n === 1 ? one : many}`;

/**
 * The watch has no hands, so the words stand where they would be, at nine and at three.
 * Ask, and they count up with the gongs until they say the visitor's own time.
 * Scrolling puts the lamp out. The watch works just as well in the dark, which is what it was invented for.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReduced();
  const { time, lit, busy, strike } = useStrike(watches[0].voice);

  useGSAP(() => {
    if (reduced) return;
    const el = root.current!;
    const st = ScrollTrigger.create({
      trigger: el, start: "top top", end: "bottom bottom",
      onUpdate: ({ progress }) => {
        const dark = gsap.utils.clamp(0, 1, (progress - 0.12) / 0.5);
        el.style.setProperty("--dark", dark.toFixed(3));
        el.toggleAttribute("data-night", dark > 0.5);
      },
    });
    return () => { st.kill(); el.style.removeProperty("--dark"); el.removeAttribute("data-night"); };
  }, { dependencies: [reduced], scope: root, revertOnUpdate: true });

  const c = time && counts(time);
  const hours = c ? Math.min(lit, c.hour) : 0;
  const quarters = c ? Math.min(Math.max(lit - c.hour, 0), c.quarter) : 0;
  const minutes = c ? Math.max(lit - c.hour - c.quarter, 0) : 0;
  const left = !c ? "No hands." : hours ? capital(word(hours)) : "";
  const right = !c ? "Just ask." : !busy ? minuteWord(time.m) : quarters + minutes ? word(quarters * 15 + minutes) : "";
  const parts = c && [c.quarter && times(c.quarter, "pair", "pairs"), c.minute && times(c.minute, "high", "high")].filter(Boolean).join(", ");

  return (
    <section ref={root} className="night" aria-label="Ask the watch">
      <div className="night-in">
        <div className="night-pic"><ArtImage src="/small-hours/lamp.webp" tall="/small-hours/lamp-tall.webp" priority alt="A steel wristwatch lying on rumpled linen in lamplight. Its face is deep red enamel, engraved in waves, with no hands and no numbers." /></div>
        <div className="night-pic night-down" data-on={busy || undefined}><ArtImage src="/small-hours/lamp-down.webp" tall="/small-hours/lamp-tall-down.webp" asMade alt="" /></div>
        <div className="night-pic night-dark"><ArtImage src="/small-hours/dark.webp" tall="/small-hours/dark-tall.webp" asMade alt="" /></div>
        <h1 className="sr">Small Hours: a watch with no hands. Ask it, and it strikes the time.</h1>

        <div className="hand hand-hour">
          <p className="hand-word" aria-hidden="true">{left || "\u00a0"}</p>
          <div className="hand-score">{c && <><Score time={time} lit={lit} only={["hour"]} /><small>{times(c.hour, "low", "low")}</small></>}</div>
        </div>
        <button type="button" className="ask" onClick={() => strike(now())}><span>{busy ? "Skip to the end" : time ? "Ask it again" : "Ask it the time"}</span></button>
        <div className="hand hand-minute">
          <p className="hand-word" aria-hidden="true">{right || "\u00a0"}</p>
          <div className="hand-score">{c && <><Score time={time} lit={lit} className="score-all" /><Score time={time} lit={lit} only={["quarter", "minute"]} /><small>{parts}</small></>}</div>
        </div>
        <p className="sr" role="status">{time && !busy ? `It is ${say(time)}.` : ""}</p>

        <div className="night-foot night-lit">
          <p>Small Hours makes watches that tell you the time out loud, on two steel gongs. Press the slide on the side, and listen.</p>
          <p>Nine a year, from £44,000</p>
        </div>
        <div className="night-foot night-out">
          <p>{WHY}</p>
          <p>Ask it again</p>
        </div>
      </div>
      {reduced && <p className="night-still">{WHY}</p>}
    </section>
  );
}
