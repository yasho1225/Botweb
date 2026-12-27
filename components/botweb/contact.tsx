"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ORG_TYPE_OPTIONS, PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { place, Scene, shapes, Shot } from "./scene";
import { formspreeUrl, sendRequest } from "@/lib/contact-form";

/** The address, for people who would rather write an email. */
function Address() {
  const [note, setNote] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PRIMARY_CONTACT_EMAIL);
      setNote("Copied. Paste it into a new email.");
    } catch {
      setNote("Copying is blocked in this browser. Use the link instead.");
    }
  };
  return (
    <div className="address">
      <p>Rather use email?</p>
      <p><a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>{PRIMARY_CONTACT_EMAIL}</a> <button type="button" onClick={copy}>Copy</button></p>
      <p role="status">{note}</p>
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

/** The board over the shop front, painted with whatever the visitor writes. It hangs straight, so the letters can be laid on flat. */
function Sign({ shape, name }: { shape: (typeof shapes)[number]; name: string }) {
  const [w, h] = shape === "wide" ? [1920, 1080] : [1080, 1080], [a, b, , d] = place("yours", shape).spots!.sign as number[][];
  const wide = (b[0] - a[0]) * w, high = (d[1] - a[1]) * h;
  return (
    <svg className={`over sign ${shape}`} viewBox={`0 0 ${w} ${h}`}>
      <text x={((a[0] + b[0]) / 2) * w} y={((a[1] + d[1]) / 2) * h} fontSize={Math.min(high * 0.66, (wide * 1.5) / name.length)} textAnchor="middle" dominantBaseline="central">{name}</text>
    </svg>
  );
}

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
    if (status === "sent") { document.getElementById("contact")?.scrollIntoView(); done.current?.focus({ preventScroll: true }); }
    if (status === "idle" && again.current) { again.current = false; (form.current?.elements.namedItem("org") as HTMLElement)?.focus(); }
  }, [status]);
  // The sign carries the group's own name as they write it, because by the end it is their building.
  const [name, setName] = useState("");
  const problemBox = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!error) return;
    problemBox.current?.focus({ preventScroll: true });
    problemBox.current?.scrollIntoView({ block: "center" });
  }, [error]);

  return (
    <section id="contact" className="contact" data-tone="dark" aria-labelledby="contact-title">
      <Scene><Shot name="yours" tallSizes="120vw" />{shapes.map((s) => <Sign key={s} shape={s} name={name.trim() || "Your group"} />)}</Scene>
      <div className="contact-sheet" data-tone="light" data-ground data-land>
        <h2 id="contact-title">Let’s put {name.trim() ? <em>{name.trim()}</em> : "you"} on the map.</h2>
        {status === "sent" ? (
          <div className="sent">
            <h3 ref={done} tabIndex={-1}>We’ve got it. Thank you.</h3>
            <p>We aim to reply within two business days. Keep an eye on your inbox, and your spam folder just in case.</p>
            <button type="button" className="btn" onClick={() => { again.current = true; setName(""); setStatus("idle"); }}>Send another message</button>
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
            <p className="wide need">A volunteer aims to reply within two business days, then we set up a short call. We need every answer except the one marked optional.</p>
            <div className="wide"><label>Organization name<input {...field("org")} maxLength={80} autoComplete="organization" onChange={(e) => { setName(e.target.value); if (errors.org) setErrors((x) => ({ ...x, org: undefined })); }} /></label>{problem("org")}<p className="shopsign" aria-hidden><span>{name.trim() || "Your group"}</span></p></div>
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
        <Address />
      </div>
    </section>
  );
}
