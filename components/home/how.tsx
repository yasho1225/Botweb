"use client";

import { useEffect, useRef, useState } from "react";
import s from "./how.module.css";

const steps = [
  ["You tell us what it’s for", "Write to us in a few lines. We aim to reply within two business days, then we set up a short call."],
  ["We draw it", "You see the whole page as a sketch first. Moving things around is easy at this point, so say so."],
  ["We build it", "A small site usually takes one to two weeks once we agree on the plan. We cover hosting and the domain to get it launched."],
  ["You run it", "You get the files, the accounts and written instructions. We show your team how to make changes, and stay on to help for a while."],
] as const;
const at = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const pic = (n: string) => ({ src: `/sites/${n}-1000.webp`, srcSet: `/sites/${n}-1000.webp 1000w, /sites/${n}-2000.webp 2000w`, sizes: "(max-width: 899px) 100vw, 66vw", width: 2000, height: 1250 });

/** One of the example sites, from the first message to the finished page. Scrolling does the work. */
export function How() {
  const wrap = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const read = () => {
      const r = wrap.current!.getBoundingClientRect(), p = at(-r.top, 0, r.height - window.innerHeight), el = pin.current!;
      el.style.setProperty("--ask", String(1 - at(p, 0.17, 0.25)));
      el.style.setProperty("--draw", String(at(p, 0.2, 0.42)));
      el.style.setProperty("--make", String(at(p, 0.5, 0.74)));
      setStep(p < 0.22 ? 0 : p < 0.5 ? 1 : p < 0.77 ? 2 : 3);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, []);
  return (
    <section ref={wrap} id="how" className={s.how} data-tone="dark" aria-label="How it goes">
      <div ref={pin} className={s.pin}>
        <ol className={s.steps}>
          {steps.map(([t, d], i) => <li key={t} data-on={step === i || undefined}><h2>{t}</h2><p>{d}</p></li>)}
        </ol>
        <div className={s.frame} aria-hidden>
          {/* eslint-disable @next/next/no-img-element */}
          <img {...pic("pantry-sketch")} alt="" className={s.sketch} loading="lazy" />
          <img {...pic("pantry")} alt="" className={s.done} loading="lazy" />
          {/* eslint-enable @next/next/no-img-element */}
          <p className={s.letter}>Hi! We run a food pantry on Elm Street. People keep calling to ask when we’re open and whether they need ID. (They don’t.) Could a website help?</p>
        </div>
      </div>
    </section>
  );
}
