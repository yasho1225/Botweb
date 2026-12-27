"use client";

import { MotionConfig, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const steps = [
  { title: "You tell the story", text: "What you do, who it’s for and what you wish people knew. There’s no application and no commitment. We aim to reply within two business days." },
  { title: "We plan it together", text: "On a short intro call we agree on goals, scope and what success looks like. You get a timeline that fits." },
  { title: "It takes shape", text: "We design and build with your feedback along the way, so nothing at launch is a surprise." },
  { title: "It’s out in the world", text: "Your site goes live. We aim for one to two weeks once the plan is agreed. Then we hand everything over, and stay on to help for a period we set with you at the start." },
];

const spring = { type: "spring", duration: 0.7, bounce: 0.16 } as const;

/** One made-up organization's flyer, which rearranges itself into its website. The same pieces move; nothing is swapped. */
function Flyer({ stage }: { stage: number }) {
  return (
    <div className="flyer-stage" data-stage={stage} role="img" aria-label={["A photocopied flyer for an example food pantry.", "The same flyer reduced to an outlined page plan.", "The page plan with a picture and a color for the button.", "The finished website in a browser, with the opening hours up front."][stage]}>
      <motion.div layout transition={spring} className="flyer" style={{ borderRadius: stage === 3 ? 10 : 0 }}>
        {stage === 3 && <motion.div className="fl-bar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}><i /><i /><i /><span>elmstreetpantry.example</span></motion.div>}
        <motion.p layout transition={spring} className="fl-title"><motion.span layout="position">Elm Street Pantry</motion.span></motion.p>
        <motion.div layout transition={spring} className="fl-pic">
          <svg viewBox="0 0 120 90" aria-hidden>
            <g className="fl-ink">
              <rect x="14" y="30" width="26" height="46" /><rect x="14" y="40" width="26" height="22" className="fl-label" />
              <path d="M58 76c-9-10-13-24-7-34 3-5 11-5 14 0 6 10 2 24-7 34z" className="fl-carrot" /><path d="M57 38c-2-9-8-13-13-14m14 14c0-10 2-15 6-19m-5 19c3-8 8-11 13-11" className="fl-leaf" />
              <path d="M78 50h30l-4 26H82z" className="fl-bowl" /><path d="M82 50c0-12 22-12 22 0" className="fl-bread" />
            </g>
          </svg>
          {stage >= 2 && <motion.div className="fl-photo-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}><Image src="/pantry/lamp.webp" alt="" fill sizes="(max-width: 800px) 50vw, 30vw" className="fl-photo" /></motion.div>}
        </motion.div>
        <motion.p layout transition={spring} className="fl-text"><motion.span layout="position">Free groceries every Saturday, 9 to noon. No questions asked.</motion.span></motion.p>
        <motion.span layout transition={spring} className="fl-btn"><motion.span layout="position">{stage === 0 ? "Everyone welcome" : "Plan a visit"}</motion.span></motion.span>
        <motion.div layout transition={spring} className="fl-tabs">
          {["Visit", "Give", "Help", "Ask"].map((t) => <motion.i layout transition={spring} key={t}><motion.span layout="position">{t}</motion.span></motion.i>)}
        </motion.div>
        {stage === 3 && (
          <motion.div className="fl-hours" initial={{ opacity: 0, transform: "scale(0.94) translateY(8px)" }} animate={{ opacity: 1, transform: "scale(1) translateY(0px)" }} transition={{ delay: 0.45, duration: 0.3, ease: [0.23, 1, 0.32, 1] }}>
            <b>Open this Saturday</b><span>9 to noon, 12 Elm Street. Everyone is welcome.</span>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

export function Process() {
  const [stage, setStage] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setStage(Number((e.target as HTMLElement).dataset.i)); }),
      // On phones the picture fills the top half, so a step is current once it reaches the space below it.
      { rootMargin: matchMedia("(max-width: 800px) and (max-aspect-ratio: 1/1), (max-width: 800px) and (min-height: 576px)").matches ? "-72% 0px -24% 0px" : "-48% 0px -48% 0px" },
    );
    list.current?.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <section id="process" className="process" data-tone="light" data-ground aria-labelledby="process-title">
        <h2 id="process-title" className="big">From a flyer to a website in four steps.</h2>
        <div className="process-body">
          <ol ref={list}>
            {steps.map((s, i) => (
              <li key={s.title} data-i={i} data-on={stage === i || undefined}>
                <div className={i === steps.length - 1 ? "process-last" : undefined}>
                  <h3><span>{i + 1}</span>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="process-visual">
            <Flyer stage={stage} />
            <p className="note">We made up Elm Street Pantry. <a href="/examples/elm-street-pantry">Open its finished website</a></p>
          </div>
        </div>
        <p className="process-end"><a href="#contact" className="btn">Get your website</a> <span>Step one is a short form. There’s no commitment.</span></p>
      </section>
    </MotionConfig>
  );
}
