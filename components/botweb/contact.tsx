"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ORG_TYPE_OPTIONS, PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { sendRequest } from "@/lib/contact-form";

function Slips() {
  const [taken, setTaken] = useState<number[]>([]);
  const [note, setNote] = useState("");
  return (
    <div className="slips-wrap">
      <p id="slips-label">Rather use email? Pull a tab to copy the address.</p>
      <div className="slips" role="group" aria-labelledby="slips-label">
        {Array.from({ length: 9 }, (_, i) => (
          <button
            key={i}
            type="button"
            className="slip"
            tabIndex={i === 0 ? 0 : -1}
            aria-hidden={i > 0 || undefined}
            aria-label={`${PRIMARY_CONTACT_EMAIL}, copy this address`}
            data-taken={taken.includes(i) || undefined}
            onClick={async () => {
              setTaken((t) => [...t, i]);
              window.setTimeout(() => setTaken((t) => t.filter((x) => x !== i)), 2600);
              try {
                await navigator.clipboard.writeText(PRIMARY_CONTACT_EMAIL);
                setNote("Copied. Paste it into a new email.");
              } catch {
                setNote("Copying is blocked in this browser. Use the link below.");
              }
            }}
          >
            <span>{PRIMARY_CONTACT_EMAIL}</span>
          </button>
        ))}
      </div>
      <p className="slip-note"><a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>{PRIMARY_CONTACT_EMAIL}</a> <span role="status">{note}</span></p>
    </div>
  );
}

export function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const done = useRef<HTMLHeadingElement>(null);
  // Runs after the confirmation is on the page, however slow the device is.
  useEffect(() => { if (status === "sent") done.current?.focus(); }, [status]);
  const problemBox = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!error) return;
    problemBox.current?.focus({ preventScroll: true });
    problemBox.current?.scrollIntoView({ block: "center" });
  }, [error]);

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact-head">
        <h2 id="contact-title" className="big">Tell us your story.</h2>
        <p className="lede">Start with what you do and who you do it for. A volunteer aims to reply within two business days, then we set up a short call to plan it together.</p>
      </div>
      <div className="slipform">
        {status === "sent" ? (
          <div className="sent">
            <h3 ref={done} tabIndex={-1}>Got it. Thank you.</h3>
            <p>We aim to reply within two business days. Keep an eye on your inbox, and your spam folder just in case.</p>
            <button type="button" className="btn" onClick={() => setStatus("idle")}>Send another message</button>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (status === "sending") return;
              setError(null);
              setStatus("sending");
              const problem = await sendRequest(e.currentTarget);
              setError(problem);
              setStatus(problem ? "idle" : "sent");
            }}
          >
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="gotcha" aria-hidden />
            <label className="wide">Organization name<input name="org" required autoComplete="organization" /></label>
            <label>Your name<input name="contact" required autoComplete="name" /></label>
            <label>Email address<input name="email" type="email" required autoComplete="email" inputMode="email" /></label>
            <label className="wide">Kind of organization
              <select name="orgType" required defaultValue="">
                <option value="" disabled>Choose one</option>
                {ORG_TYPE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
            <label className="wide">What do you do, and what should people know about it?<textarea name="message" required rows={4} /></label>
            <div className="wide form-end">
              <button type="submit" className="btn" aria-disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send it to us"}</button>
              <p className="fine">No commitment. We only use this to reply to you. <Link href="/privacy">Privacy</Link></p>
            </div>
            <p className="wide form-error" role="alert" ref={problemBox} tabIndex={-1}>{error && <>{error} <a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>Email us instead</a></>}</p>
          </form>
        )}
      </div>
      <Slips />
    </section>
  );
}
