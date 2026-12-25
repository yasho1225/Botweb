"use client";

import { useEffect, useRef, useState } from "react";
import { people } from "./people";
import { Stamp, stamps, type StampKind } from "./stamp";

const papers = [["plain", "Plain"], ["lines", "Ruled"], ["grid", "Squared"], ["pink", "Pink"]] as const;
const inks = [["#1a35c9", "Blue"], ["#17181c", "Black"], ["#b3142a", "Red"], ["#0c6b4c", "Green"]] as const;
const LIMIT = 620;
type Step = "write" | "fold" | "stamp" | "mail" | "done";

/** One page, one pen. When it is done the page folds itself up, takes a stamp and goes into the box. Nothing is sent anywhere. */
export function Desk({ to }: { to?: string }) {
  const [who, setWho] = useState(people.some((p) => p.id === to) ? to! : people[0].id);
  const person = people.find((p) => p.id === who)!;
  const [paper, setPaper] = useState<string>("lines"), [ink, setInk] = useState<string>(inks[0][0]);
  const [text, setText] = useState(""), [from, setFrom] = useState("");
  const [step, setStep] = useState<Step>("write"), [stamp, setStamp] = useState<StampKind | null>(null);
  const [missing, setMissing] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null), stage = useRef<HTMLDivElement>(null), said = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (step === "fold") { const t = setTimeout(() => setStep("stamp"), 1900); return () => clearTimeout(t); }
    if (step === "mail") { const t = setTimeout(() => setStep("done"), 1500); return () => clearTimeout(t); }
    if (step === "stamp" || step === "done") said.current?.focus({ preventScroll: true });
  }, [step]);

  const fold = () => {
    if (!text.trim()) { setMissing(true); area.current?.focus(); return; }
    setStep("fold");
    stage.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  const again = () => { setText(""); setStamp(null); setStep("write"); };
  const sheet = (
    <div className={`w-paper p-${paper}`} style={{ color: ink }}>
      <p className="w-dear">Dear {person.name},</p>
      {step === "write"
        ? <textarea ref={area} id="letter" value={text} maxLength={LIMIT} onChange={(e) => { setText(e.target.value); setMissing(false); }} placeholder={person.ask} aria-label={`Your letter to ${person.name}`} aria-invalid={missing || undefined} aria-describedby="left" />
        : <p className="w-body">{text}</p>}
      <div className="w-sign">Yours, {step === "write" ? <input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={24} placeholder="your first name" aria-label="Your first name" autoComplete="given-name" /> : from || "a neighbor"}</div>
    </div>
  );

  return (
    <div className="w-desk" data-step={step}>
      <div className="w-tools">
        <h1 ref={step === "write" ? undefined : said} tabIndex={-1}>{{ write: "One page. Take your time.", fold: "Folding…", stamp: "It needs a stamp.", mail: "Off it goes.", done: "In the box." }[step]}</h1>
        {step === "write" && (
          <form onSubmit={(e) => { e.preventDefault(); fold(); }}>
            <label className="w-to">To <select value={who} onChange={(e) => setWho(e.target.value)}>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
            <p>{person.name} likes {person.likes}.</p>
            <fieldset><legend>Paper</legend>{papers.map(([k, n]) => <label key={k} className="w-pick"><input type="radio" name="paper" checked={paper === k} onChange={() => setPaper(k)} /><i className={`p-${k}`} /><span>{n}</span></label>)}</fieldset>
            <fieldset><legend>Ink</legend>{inks.map(([c, n]) => <label key={c} className="w-pick"><input type="radio" name="ink" checked={ink === c} onChange={() => setInk(c)} /><i className="w-ink" style={{ background: c }} /><span>{n}</span></label>)}</fieldset>
            <p id="left" className="w-left" role={missing ? "alert" : undefined}>{missing ? "The page is empty. One line is enough to start." : `Room for ${LIMIT - text.length} more letters`}</p>
            <button className="s-btn" type="submit">Fold it up</button>
          </form>
        )}
        {step === "stamp" && (
          <div>
            <fieldset><legend>Pick one</legend><div className="w-stamps">{stamps.map(([k, n]) => <button type="button" key={k} aria-pressed={stamp === k} onClick={() => setStamp(k)}><Stamp kind={k} /><span>{n}</span></button>)}</div></fieldset>
            <button className="s-btn" type="button" disabled={!stamp} onClick={() => setStep("mail")}>Drop it in the box</button>
          </div>
        )}
        {step === "done" && (
          <div>
            <p>Slowpost is made up, so your letter never left this page. But you wrote it, and somebody you know would like it. Print it and give it to them.</p>
            <p className="w-after"><button className="s-btn" type="button" onClick={() => window.print()}>Print my letter</button><button className="s-text" type="button" onClick={again}>Write another</button></p>
          </div>
        )}
      </div>
      <div className="w-stage" ref={stage}>
        <div className="w-sheet">{sheet}</div>
        {step !== "write" && (
          <div className="w-letter" aria-hidden="true">
            <div className="w-env">
              <div className="w-inside" />
              <div className="w-thirds">{[0, 1, 2].map((i) => <div key={i} className={`w-third t${i}`}><div style={{ transform: `translateY(${-i * 33.333}%)` }}>{sheet}</div></div>)}</div>
              <div className="w-face"><p>{person.name}<br />Maple Row<br />Little Wick</p>{stamp && <Stamp key={stamp} kind={stamp} className="w-stuck" />}</div>
            </div>
            <div className="w-box"><span>Letters</span></div>
          </div>
        )}
      </div>
      <div className="w-print">{sheet}</div>
    </div>
  );
}
