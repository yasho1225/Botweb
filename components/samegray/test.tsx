"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useMedia } from "@/components/shared/use-media";
import { Hole } from "./hole";

const LONG = 85.6, SHORT = 53.98; // mm, the two sides of every bank card
const ANGLE = (13.5 * Math.PI) / 180; // where the blind spot begins, after Li et al. (2020)
const TRUE_L = 60.3; // lightness of #919191 on a scale from 0 (black) to 100 (white)
const TRIALS = [
  { name: "On white", ground: "#ffffff", start: 38 },
  { name: "On yellow", ground: "#ffd23f", start: 80 },
  { name: "On black", ground: "#0d0b10", start: 44 },
  { name: "On red", ground: "#d8301f", start: 78 },
  { name: "On blue", ground: "#1f2f9e", start: 42 },
];

/** Lightness (CIE L*) to a gray the screen can show. */
function grayOf(l: number) {
  const y = l > 8 ? ((l + 16) / 116) ** 3 : l / 903.3;
  const v = Math.round((y <= 0.0031308 ? y * 12.92 : 1.055 * y ** (1 / 2.4) - 0.055) * 255);
  return `rgb(${v} ${v} ${v})`;
}
const cm = (mm: number) => `${Math.round(mm / 10)} cm (${Math.round(mm / 25.4)} in)`;

type Step = "hello" | "card" | "hole" | "match" | "done";

export function Test() {
  const [step, setStep] = useState<Step>("hello");
  // A phone is narrower than a card, so there the card stands upright.
  const upright = useMedia("(max-width: 760px)");
  const side = upright ? SHORT : LONG;
  const [chosen, setChosen] = useState<number | null>(null);
  const [gone, setGone] = useState<number[]>([]);
  const [n, setN] = useState(0);
  const [value, setValue] = useState(TRIALS[0].start);
  const [answers, setAnswers] = useState<number[]>([]);
  const [copied, setCopied] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const a = useId(), b = useId();
  const card = Math.round(chosen ?? (upright ? 290 : 380));
  const perMm = card / side;
  const distance = gone.length ? gone.reduce((x, y) => x + y, 0) / gone.length / perMm / Math.tan(ANGLE) : null;

  // Each step starts at its own heading, for eyes and for screen readers.
  useEffect(() => { if (first.current) { first.current = false; return; } heading.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "instant" }); }, [step, n]);

  function answer() {
    const all = [...answers, value];
    setAnswers(all);
    if (n + 1 < TRIALS.length) { setN(n + 1); setValue(TRIALS[n + 1].start); } else setStep("done");
  }
  function restart() { setStep("hello"); setGone([]); setAnswers([]); setN(0); setValue(TRIALS[0].start); setCopied(""); }

  if (step === "hello") return (
    <section className="test hello">
      <h1 ref={heading} tabIndex={-1}>We need ordinary eyes. Yours will do.</h1>
      <div className="cols">
        <p>Three steps, about three minutes. Bring a bank card, any one will do: we only need its size. Wear your glasses if you usually do, and turn off any night mode on your screen.</p>
        <p>At the end you see your own result, and nobody else does. Nothing you do here is sent or saved, and it is not a medical test.</p>
      </div>
      <button className="act" onClick={() => setStep("card")}>Start the test</button>
    </section>
  );

  if (step === "card") return (
    <section className="test">
      <p className="where">Step 1 of 3</p>
      <h1 ref={heading} tabIndex={-1}>Hold your card against the screen.</h1>
      <p>{upright ? "Stand it upright. Every bank card is 54 mm across its short side." : "Every bank card is 85.6 mm wide."} Make the drawing the same width as yours, and we know how big things really are on your screen.</p>
      <div className={upright ? "card-room up" : "card-room"}><div className={upright ? "card up" : "card"} style={{ width: card }} aria-hidden="true"><i /></div></div>
      <div className="demo-do">
        <label htmlFor={a}>Width of the drawing</label>
        <input id={a} type="range" min={upright ? 200 : 240} max={upright ? 370 : 700} value={card} aria-valuetext={`${card} pixels`} onChange={(e) => setChosen(+e.target.value)} />
        <button className="act" onClick={() => setStep("hole")}>They match</button>
      </div>
    </section>
  );

  if (step === "hole") return (
    <section className="test">
      <p className="where">Step 2 of 3{gone.length ? ", once more" : ""}</p>
      <h1 ref={heading} tabIndex={-1}>Cover your left eye. Look at the cross.</h1>
      <p>{gone.length ? "Good. Do it once more, and we take the average." : "Sit as you normally do. Keep your right eye on the cross and move the dot until it disappears. On a phone, hold it about a hand’s length from your face."}</p>
      <Hole onGone={(part, stage) => {
        const all = [...gone, part * stage.clientWidth];
        setGone(all);
        if (all.length === 2) setStep("match");
      }} />
      <button className="quiet" onClick={() => { setGone([]); setStep("match"); }}>It never vanishes, skip this step</button>
    </section>
  );

  if (step === "match") {
    const t = TRIALS[n];
    return (
      <section className="test match">
        <p className="where">Step 3 of 3, square {n + 1} of {TRIALS.length}</p>
        <h1 ref={heading} tabIndex={-1}>Make the right square look like the left one.</h1>
        {n === 0 && <p>{distance ? `You are about ${cm(distance)} from the screen. ` : ""}Go by what you see, not by what you know. Don’t squint.</p>}
        <div className="pair">
          <div style={{ background: t.ground }}><i style={{ background: "#919191" }} /></div>
          <div style={{ background: "#dcdcdc" }}><i style={{ background: grayOf(value) }} /></div>
        </div>
        <div className="demo-do">
          <label htmlFor={b}>Darker or lighter</label>
          <input id={b} type="range" min={20} max={95} step={0.5} value={value} aria-valuetext={`Lightness ${Math.round(value)} of 100`} onChange={(e) => setValue(+e.target.value)} />
          <button className="act" onClick={answer}>They look the same</button>
        </div>
      </section>
    );
  }

  const ways = new Set(answers.map((v) => Math.round(v))).size;
  const spread = Math.max(...answers) - Math.min(...answers);
  const order = answers.map((v, i) => ({ v, i })).sort((p, q) => p.v - q.v);
  const dark = TRIALS[order[0].i], light = TRIALS[order[order.length - 1].i];
  const lines = [
    "My result from the Samegray vision test (a concept project by BotWeb)",
    ...answers.map((v, i) => `${TRIALS[i].name}: looked like lightness ${v.toFixed(0)} (really ${TRUE_L.toFixed(0)})`),
    ...(distance ? [`Distance from the screen: about ${cm(distance)}`] : []),
  ].join("\n");
  return (
    <section className="test result">
      <h1 ref={heading} tabIndex={-1}>{spread < 3 ? "You saw the same gray every time." : `One gray. You saw it ${ways} ways.`}</h1>
      <p className="lede">{spread < 3
        ? "That is rare, and careful. Try again from further away, and answer faster."
        : `The left square was #919191 all five times. It looked darkest to you ${dark.name.toLowerCase()} and lightest ${light.name.toLowerCase()}, a difference of ${spread.toFixed(0)} steps out of 100.`}</p>
      <div className="scale" role="table" aria-label="How light the same gray looked to you, from 0, black, to 100, white">
        {answers.map((v, i) => (
          <div role="row" key={TRIALS[i].name}>
            <span role="rowheader">{TRIALS[i].name}</span>
            <span role="cell" className="line"><i className="seen" style={{ left: `${((v - 20) / 75) * 100}%`, background: TRIALS[i].ground }}><b style={{ background: grayOf(v) }} /></i><em style={{ left: `${((v - 20) / 75) * 100}%` }}>{v.toFixed(0)}</em></span>
          </div>
        ))}
        <div className="truth" aria-hidden="true"><span /><span className="line"><i style={{ left: `${((TRUE_L - 20) / 75) * 100}%` }} /></span></div>
        <p>The line marks the gray that was really there: {TRUE_L.toFixed(0)}. Further left means it looked darker to you, further right means lighter.</p>
      </div>
      {distance && <p>Your blind spot says you sat about {cm(distance)} from the screen. Check it with a ruler: this method is usually right to within a few centimeters.</p>}
      <p className="go">
        <button className="act" onClick={() => navigator.clipboard.writeText(lines).then(() => setCopied("Copied. This is the only copy."), () => setCopied("Your browser didn’t allow copying. You can print the page."))}>Copy my result</button>
        <button className="plain" onClick={() => window.print()}>Print it</button>
        <button className="plain" onClick={restart}>Do it again</button>
      </p>
      <p role="status">{copied}</p>
      <p>Samegray is a concept, so there is no study to add this to. Your answers were never sent anywhere. <Link href="/samegray/findings/two-lights">Read why it happens</Link>.</p>
    </section>
  );
}
