"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ORG_TYPE_OPTIONS, PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { formspreeUrl, sendRequest } from "@/lib/contact-form";
import { Print } from "./print";

function Slips() {
  const [taken, setTaken] = useState<number[]>([]);
  const [note, setNote] = useState("");
  return (
    <div className="slips-wrap">
      <p className="slip-say"><span id="slips-label">Rather use email? Pull a tab to copy the address.</span> <span role="status">{note}</span></p>
      <p className="slip-note"><a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>{PRIMARY_CONTACT_EMAIL}</a></p>
      <div className="slips" role="group" aria-labelledby="slips-label">
        {Array.from({ length: 8 }, (_, i) => (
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
                setNote("Copying is blocked in this browser. Use the email link here.");
              }
            }}
          >
            <span>{PRIMARY_CONTACT_EMAIL}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const required = {
  org: "Add your organization’s name.",
  contact: "Add your name.",
  email: "Add your email address.",
  message: "Tell us a little about what you do.",
} as const;
type Field = keyof typeof required;

const never = () => () => {};

function check(form: HTMLFormElement) {
  const errors: Partial<Record<Field, string>> = {};
  for (const name of Object.keys(required) as Field[]) {
    const el = form.elements.namedItem(name) as HTMLInputElement;
    if (!el.value.trim()) errors[name] = required[name];
    else if (!el.validity.valid || (name === "email" && !/@[^@\s]+\.[^@\s]+$/.test(el.value.trim()))) errors[name] = "Check this address. It should look like name@example.org.";
  }
  return errors;
}

export function Contact() {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const field = (name: Field) => ({ name, required: true, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `${name}-error` : undefined, onChange: () => { if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined })); } });
  const problem = (name: Field) => errors[name] && <span className="field-error" id={`${name}-error`}>{errors[name]}</span>;
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  // Without scripts the form posts straight to Formspree, and the browser does the checking.
  const live = useSyncExternalStore(never, () => true, () => false);
  // Runs after the confirmation, or the fresh form, is on the page, however slow the device is.
  const again = useRef(false);
  useEffect(() => {
    if (status === "sent") done.current?.focus();
    if (status === "idle" && again.current) { again.current = false; (form.current?.elements.namedItem("org") as HTMLElement)?.focus(); }
  }, [status]);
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
        <Print name="can" alt="An open soup can labeled “Good causes.”, with its string running off to the right." width={1280} height={1143} x={0.5} className="contact-can" />
      </div>
      <div className="slipform">
        {status === "sent" ? (
          <div className="sent">
            <h3 ref={done} tabIndex={-1}>Got it. Thank you.</h3>
            <p>We aim to reply within two business days. Keep an eye on your inbox, and your spam folder just in case.</p>
            <button type="button" className="btn" onClick={() => { again.current = true; setStatus("idle"); }}>Send another message</button>
          </div>
        ) : (
          <form
            ref={form}
            method="post"
            action={formspreeUrl() || undefined}
            noValidate={live}
            onSubmit={async (e) => {
              e.preventDefault();
              if (status === "sending") return;
              setError(null);
              const found = check(e.currentTarget);
              setErrors(found);
              const first = Object.keys(found)[0];
              if (first) { (e.currentTarget.elements.namedItem(first) as HTMLElement).focus(); return; }
              setStatus("sending");
              const failed = await sendRequest(e.currentTarget);
              setError(failed);
              setStatus(failed ? "idle" : "sent");
            }}
          >
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="gotcha" aria-hidden />
            <p className="wide need">We need every answer except the one marked optional.</p>
            <div className="wide"><label>Organization name<input {...field("org")} autoComplete="organization" /></label>{problem("org")}</div>
            <div><label>Your name<input {...field("contact")} autoComplete="name" /></label>{problem("contact")}</div>
            <div><label>Email address<input {...field("email")} type="email" autoComplete="email" inputMode="email" /></label>{problem("email")}</div>
            <label className="wide"><span>Kind of group <small>(optional)</small></span>
              <select name="orgType" defaultValue="">
                <option value="">Choose one</option>
                {ORG_TYPE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
            <div className="wide"><label>What do you do, and what should people know about it?<textarea {...field("message")} rows={4} /></label>{problem("message")}</div>
            <div className="wide form-end">
              <button type="submit" className="btn" aria-disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send it to us"}</button>
              <p className="fine">No commitment. We only use this to reply to you. <Link href="/privacy">Privacy</Link></p>
            </div>
            <p className="wide form-error" role="alert" ref={problemBox} tabIndex={-1}>{error && <>{error} <a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>Email us instead</a></>}</p>
          </form>
        )}
        <Slips />
      </div>
    </section>
  );
}
