"use client";

import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { Wall } from "@/components/worlds/wall";
import { useGroup } from "./group";
import s from "./how.module.css";

const steps = [
  ["You tell us what it’s for", "Write to us in a few lines. We aim to reply within two business days, then we set up a short call."],
  ["We draw it", "You see the whole site as a sketch first. Moving things around is easy at this point, so say so."],
  ["We build it", "A small site usually takes one to two weeks once we agree on the plan. We cover hosting and the domain to get it launched."],
  ["You run it", "You get the files, the accounts and written instructions. We show your team how to make changes, and stay on to help for a while."],
] as const;
const at = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

/** One garden's website, from the first message to the finished page. Scrolling does the work. */
export function How() {
  const reduced = useReduced();
  const typed = useGroup().trim();
  const wrap = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const read = () => {
      const r = wrap.current!.getBoundingClientRect(), span = r.height - window.innerHeight;
      const p = at(-r.top, 0, span);
      const el = pin.current!;
      el.style.setProperty("--ask", String(1 - at(p, 0.17, 0.25)));
      el.style.setProperty("--draw", String(at(p, 0.2, 0.42)));
      el.style.setProperty("--make", String(at(p, 0.5, 0.74)));
      setStep(p < 0.22 ? 0 : p < 0.5 ? 1 : p < 0.77 ? 2 : 3);
      setNear(r.top < window.innerHeight * 1.5 && r.bottom > -200);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, []);
  const name = typed || "Backlot";
  return (
    <section ref={wrap} id="how" className={s.how} data-tone="dark" aria-label="How it goes">
      <div ref={pin} className={s.pin}>
        <ol className={s.steps}>
          {steps.map(([t, d], i) => <li key={t} data-on={step === i || undefined}><h2>{t}</h2><p>{d}</p></li>)}
        </ol>
        <div className={s.frame} aria-hidden>
          {near && <>
            <div className={s.sketch}><Wall name={name} live={false} drawn /></div>
            <div className={s.done}><Wall name={name} live={false} reduced={reduced} /></div>
            <i className={s.edge} />
          </>}
          <p className={s.letter}>Hi! We’re {typed ? typed : "a garden behind the laundromat on Fifth"}. People keep asking which beds are free and we keep losing the notebook. Could a website help?</p>
        </div>
      </div>
    </section>
  );
}
