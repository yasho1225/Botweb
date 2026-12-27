"use client";

import { useEffect, useRef, useState } from "react";
import { watchBy, watches, type Watch } from "./data";
import { Engraving, Score } from "./score";
import { chosenMinute, chosenWatch } from "./store";
import { capital, say } from "./strike";
import { useStrike } from "./use-strike";

/** The request. It is a concept, so the page says plainly that nothing leaves the browser. */
export function Request() {
  const t = chosenMinute.use();
  const slug = chosenWatch.use(), w = watchBy(slug)!;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [why, setWhy] = useState("");
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);
  const { lit, busy, strike } = useStrike(w.voice);
  const heading = useRef<HTMLHeadingElement>(null), form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (done) heading.current?.focus(); }, [done]);
  const noName = !name.trim(), noEmail = !/^\S+@\S+\.\S+$/.test(email.trim());

  if (done) return (
    <section className="card" data-w={w.file} aria-labelledby="card-t">
      <h2 id="card-t" ref={heading} tabIndex={-1}>{capital(say(t))} is kept for {name.trim()}.</h2>
      <div className="card-score"><Score time={t} lit={busy ? lit : 99} /></div>
      {why.trim() && <p className="card-why">{why.trim()}</p>}
      <p>{w.name}, {w.enamel.split(",")[0].toLowerCase()} enamel, {w.price}. This is where a real watchmaker would write back to you. Small Hours is a concept, so nothing was sent, saved or charged.</p>
      <p className="card-do"><button type="button" className="press" onClick={() => strike(t)}>{busy ? "Stop" : "Hear it"}</button><button type="button" className="text" onClick={() => setDone(false)}>Change something</button></p>
      <div className="card-pic">
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized, and already loaded above */}
        <img src="/small-hours/back.webp" width={1760} height={990} alt={`The steel back of the watch, with ${say(t)} engraved as its strikes.`} />
        <div><Engraving time={t} lit={busy ? lit : 99} /></div>
      </div>
    </section>
  );

  return (
    <form ref={form} className="request" noValidate onSubmit={(e) => {
      e.preventDefault(); setTried(true);
      if (noName || noEmail) { form.current?.querySelector<HTMLInputElement>(noName ? "#r-name" : "#r-email")?.focus(); return; }
      setDone(true);
    }}>
      <fieldset className="request-watch">
        <legend>Which voice should say it?</legend>
        {watches.map((x) => (
          <label key={x.slug} data-w={x.file}><input type="radio" name="watch" value={x.slug} checked={slug === x.slug} onChange={() => chosenWatch.set(x.slug as Watch["slug"])} /><span className="dot" aria-hidden="true" /><span><strong>{x.name}</strong>{x.sounds}, {x.price}</span></label>
        ))}
      </fieldset>
      <div className="request-you">
        <p><label htmlFor="r-name">Your name</label><input id="r-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={tried && noName} aria-describedby={tried && noName ? "e-name" : undefined} />{tried && noName && <em id="e-name">Please tell us your name.</em>}</p>
        <p><label htmlFor="r-email">Email</label><input id="r-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={tried && noEmail} aria-describedby={tried && noEmail ? "e-email" : undefined} />{tried && noEmail && <em id="e-email">Please check the email address.</em>}</p>
        <p><label htmlFor="r-why">What happened at {say(t)}? You don’t have to say.</label><textarea id="r-why" rows={3} maxLength={240} value={why} onChange={(e) => setWhy(e.target.value)} /></p>
        <button type="submit" className="press">Ask for {w.name}</button>
        <p className="request-note">A concept form. Nothing you type leaves this page.</p>
      </div>
    </form>
  );
}
