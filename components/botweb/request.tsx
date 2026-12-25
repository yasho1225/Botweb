"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ORG_TYPE_OPTIONS, PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { formspreeUrl, sendRequest } from "@/lib/contact-form";
import { useName } from "./sign/name";

const required = {
  org: "Add your group’s name.",
  contact: "Add your name.",
  email: "Add your email address.",
  message: "Tell us a little about what you do.",
} as const;
type Field = keyof typeof required;
const never = () => () => {};
const reducedNow = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function check(form: HTMLFormElement) {
  const errors: Partial<Record<Field, string>> = {};
  for (const name of Object.keys(required) as Field[]) {
    const el = form.elements.namedItem(name) as HTMLInputElement;
    if (!el.value.trim()) errors[name] = required[name];
    else if (!el.validity.valid || (name === "email" && !/@[^@\s]+\.[^@\s]+$/.test(el.value.trim()))) errors[name] = "Check this address. It should look like name@example.org.";
  }
  return errors;
}

export function Request() {
  const { name, setName } = useName();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const done = useRef<HTMLParagraphElement>(null), form = useRef<HTMLFormElement>(null), problemBox = useRef<HTMLParagraphElement>(null), again = useRef(false);
  // Without scripts the form posts straight to Formspree, and the browser does the checking.
  const live = useSyncExternalStore(never, () => true, () => false);
  const field = (n: Field) => ({ name: n, required: true, "aria-invalid": errors[n] ? true : undefined, "aria-describedby": errors[n] ? `${n}-error` : undefined, onInput: () => { if (errors[n]) setErrors((e) => ({ ...e, [n]: undefined })); } });
  const problem = (n: Field) => errors[n] && <span className="field-error" id={`${n}-error`}>{errors[n]}</span>;

  useEffect(() => {
    // The sign stays lit above the thank-you.
    if (status === "sent") { done.current?.focus({ preventScroll: true }); document.getElementById("request")?.scrollIntoView({ behavior: reducedNow() ? "auto" : "smooth" }); }
    if (status === "idle" && again.current) { again.current = false; (form.current?.elements.namedItem("org") as HTMLElement)?.focus(); }
  }, [status]);
  useEffect(() => { if (error) { problemBox.current?.focus({ preventScroll: true }); problemBox.current?.scrollIntoView({ block: "center" }); } }, [error]);

  return (
    <section className="request" id="request" aria-labelledby="request-title" data-tone="dark" data-sent={status === "sent" || undefined}>
      <div className="request-top">
        <h2 id="request-title">{status === "sent" ? "Got it. Thank you." : "Let’s put your name up."}</h2>
        {status === "sent" && <p ref={done} tabIndex={-1}>We have your request and aim to reply within two business days. Keep an eye on your inbox, and your spam folder just in case.</p>}
      </div>
      <div className="request-body" data-tone="solid-dark">
        {status !== "sent" && <div className="request-say">
          <p>Tell us who you are and what you do. A volunteer aims to reply within two business days, then we set up a short call.</p>
          <p>Rather write an email? <a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>{PRIMARY_CONTACT_EMAIL}</a></p>
        </div>}
        {status === "sent" ? (
          <button type="button" className="again" onClick={() => { again.current = true; setName(""); setStatus("idle"); }}>Send another request</button>
        ) : (
          <form
            ref={form} method="post" action={formspreeUrl() || undefined} noValidate={live}
            onSubmit={async (e) => {
              e.preventDefault();
              if (status === "sending") return;
              const f = e.currentTarget;
              setError(null);
              const found = check(f); setErrors(found);
              const first = Object.keys(found)[0];
              if (first) { (f.elements.namedItem(first) as HTMLElement).focus(); return; }
              setStatus("sending");
              const failed = await sendRequest(f);
              setError(failed); setStatus(failed ? "idle" : "sent");
            }}
          >
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="gotcha" aria-hidden />
            <div className="wide"><label htmlFor="f-org">Your group’s name</label><input id="f-org" {...field("org")} value={name} maxLength={90} autoComplete="organization" onChange={(e) => setName(e.target.value)} />{problem("org")}</div>
            <div><label htmlFor="f-contact">Your name</label><input id="f-contact" {...field("contact")} autoComplete="name" />{problem("contact")}</div>
            <div><label htmlFor="f-email">Email address</label><input id="f-email" {...field("email")} type="email" autoComplete="email" inputMode="email" />{problem("email")}</div>
            <fieldset className="wide">
              <legend>What kind of group? <small>Optional</small></legend>
              {ORG_TYPE_OPTIONS.map((o) => <label key={o}><input type="radio" name="orgType" value={o} /><span>{o}</span></label>)}
            </fieldset>
            <div className="wide"><label htmlFor="f-message">What do you do, and what should a website help with?</label><textarea id="f-message" {...field("message")} rows={4} />{problem("message")}</div>
            <div className="wide form-end">
              <button type="submit" className="btn" aria-disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send request"}</button>
              <p>No commitment. We only use this to reply to you. <Link href="/privacy">Privacy</Link></p>
            </div>
            <p className="wide form-error" role="alert" ref={problemBox} tabIndex={-1}>{error && <>{error} <a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>Email us instead</a></>}</p>
          </form>
        )}
      </div>
    </section>
  );
}
