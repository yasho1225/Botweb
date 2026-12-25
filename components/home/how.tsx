"use client";

import { useEffect, useRef, useState } from "react";
import s from "./how.module.css";

const steps = [
  ["You tell us what it’s for", "Write to us in a few lines. We aim to reply within two business days, then we set up a short call."],
  ["We draw it", "You see the whole page as a sketch first. Moving things around is easy at this point, so say so."],
  ["We build it", "A small site usually takes one to two weeks once we agree on the plan. We cover hosting and the domain to get it launched."],
  ["You run it", "You get the files, the accounts and written instructions. New opening hours? Your team changes them. We show you how, and stay on to help for a while."],
] as const;
const at = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

/** The sheet is a different shape on every window, so there is a drawing and a page for each. */
function Sheet({ kind, className }: { kind: string; className: string }) {
  return (
    <picture className={className}>
      <source media="(max-width: 599px)" srcSet={`/sites/pantry-phone${kind}.webp`} />
      <source media="(max-width: 899px), (max-aspect-ratio: 1/1)" srcSet={`/sites/pantry-tablet${kind}.webp`} />
      <source media="(min-aspect-ratio: 9/5)" srcSet={`/sites/pantry-ultra${kind}.webp`} />
      <img src={`/sites/pantry-wide${kind}.webp`} alt="" loading="lazy" />
    </picture>
  );
}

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
      el.toggleAttribute("data-edit", p > 0.84);
      setStep(p < 0.22 ? 0 : p < 0.5 ? 1 : p < 0.77 ? 2 : 3);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, []);
  return (
    <section ref={wrap} id="how" className={s.how} data-tone="dark" data-quiet aria-label="How it goes">
      <div ref={pin} className={s.pin}>
        <div className={s.frame} aria-hidden>
          <Sheet kind="-sketch" className={s.sketch} />
          <Sheet kind="" className={s.done} />
          <Sheet kind="-edit" className={s.edit} />
          <p className={s.letter}><small>For example</small>Hi! We run a food pantry on Elm Street. People keep calling to ask when we’re open and whether they need ID. (They don’t.) Could a website help?</p>
        </div>
        <ol className={s.steps}>
          {steps.map(([t, d], i) => <li key={t} data-on={step === i || undefined}><h2>{t}</h2><p>{d}</p></li>)}
        </ol>
      </div>
    </section>
  );
}
