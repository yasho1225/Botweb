"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const steps = [
  { title: "You tell the story", text: "What you do, who it’s for and what you wish people knew. There’s no application to fill out. We aim to reply within two business days." },
  { title: "We plan it together", text: "On a short intro call we agree on goals, scope and what success looks like. You get a timeline that fits." },
  { title: "We build, you check", text: "You see it early and often, and tell us what’s wrong with it. Nothing at launch is a surprise." },
  { title: "It goes live", text: "We aim for one to two weeks once the plan is agreed. Then we hand everything over, and stay on to help for a period we set with you at the start." },
];

const spring = { type: "spring", duration: 0.7, bounce: 0.12 } as const;
const VIEWS = [
  "A photocopied flyer for an example food pantry, with tear-off tabs.",
  "The same flyer with pen notes: make the hours the first thing people see, use a photo from a real Saturday, and turn the tabs into the menu.",
  "A first draft of the website, made from the pieces of the flyer.",
  "The finished website, with the opening hours up front.",
];

/** Pen marks, drawn over the flyer in the order someone would make them. */
function Notes() {
  const line = (d: string, delay: number) => <motion.path d={d} pathLength={1} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay, duration: 0.45, ease: [0.45, 0, 0.3, 1], opacity: { delay, duration: 0.01 } }} />;
  const say = (text: string, className: string, delay: number) => <motion.span className={className} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay, duration: 0.2 }}>{text}</motion.span>;
  return (
    <motion.div className="fl-notes" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {line("M11 69.500C8 65.500 24 64.300 46 64.200C70 64.100 91 65.200 90.500 68C90 71.300 70 72.200 46 72.200C24 72.200 8 71.500 13 67", 0.35)}
        {line("M92 67C98 66 102 64 108 61.500M102.500 61.200L108.500 61.300L105 64.800", 0.8)}
        {line("M84 38C92 38 100 36.500 108 33M102 32.600L108.500 32.800L105.500 36.500", 1.25)}
        {line("M92 92C98 92.500 102 91.500 108 90M102.600 88.200L108.500 89.900L104 93", 1.7)}
      </svg>
      {say("use a photo from a real Saturday", "n1", 1.45)}
      {say("this is what people look for. put it first!", "n2", 1.0)}
      {say("tabs = menu", "n3", 1.9)}
    </motion.div>
  );
}

/** One made-up organization's flyer, which gets marked up and rearranged into its website. The same pieces move. */
function Flyer({ stage }: { stage: number }) {
  return (
    <div className="flyer-stage" data-stage={stage} role="img" aria-label={VIEWS[stage]}>
      <motion.div layout transition={spring} className="flyer">
        <motion.p layout transition={spring} className="fl-title"><motion.span layout="position">Elm Street Pantry</motion.span></motion.p>
        <motion.div layout transition={spring} className="fl-pic" />
        <motion.p layout transition={spring} className="fl-text"><motion.span layout="position"><b>Every Saturday, 9 to noon.</b> Free groceries. No questions asked.</motion.span></motion.p>
        <motion.span layout transition={spring} className="fl-btn"><motion.span layout="position">{stage < 2 ? "Everyone welcome" : "Plan a visit"}</motion.span></motion.span>
        <motion.div layout transition={spring} className="fl-tabs">
          {["Visit", "Give", "Help", "Ask"].map((t) => <motion.i layout transition={spring} key={t}><motion.span layout="position">{t}</motion.span></motion.i>)}
        </motion.div>
        <Image src="/botweb/pantry-site.webp" alt="" width={1600} height={1000} sizes="(max-width: 800px) 95vw, 56vw" className="fl-site" />
      </motion.div>
      <AnimatePresence>{stage === 1 && <Notes />}</AnimatePresence>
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
      <section id="process" className="process" aria-labelledby="process-title">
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
        <p className="process-end"><a href="#contact" className="btn">Start a project</a> <span>Step one is a short form. There’s no commitment.</span></p>
      </section>
    </MotionConfig>
  );
}
