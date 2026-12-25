"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReduced } from "@/components/shared/use-media";
import { ORG_TYPE_OPTIONS, PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { formspreeUrl, sendRequest } from "@/lib/contact-form";
import { runWall } from "./run-wall";
import { createWall, paintText, rgb } from "./wall";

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

/** Breaks a name into at most three lines of similar length. */
function wrap(name: string) {
  const words = name.trim().split(/\s+/); if (name.length < 13 || words.length === 1) return [words.join(" ")];
  const want = Math.min(4, Math.ceil(name.length / 13)), goal = name.length / want, out = [""];
  for (const w of words) { const l = out[out.length - 1]; if (l && out.length < want && l.length + w.length / 2 > goal) out.push(w); else out[out.length - 1] = l ? `${l} ${w}` : w; }
  return out;
}

/** The last wall of the day. Whatever you type as your group's name, the evening sun writes above the form. */
function NameInLight({ name }: { name: string }) {
  const host = useRef<HTMLDivElement>(null), text = useRef<HTMLParagraphElement>(null);
  const run = useRef<ReturnType<typeof runWall> | null>(null);
  const reduced = useReduced();
  const shown = name.trim() ? name.trim().slice(0, 90) : "Your group here";
  const lines = wrap(shown), longest = Math.max(...lines.map((l) => l.length));

  useEffect(() => {
    const el = host.current!, canvas = el.querySelector("canvas")!;
    let wall: ReturnType<typeof createWall> = null, gone = false;
    // The second wall is only built once someone is on their way to it.
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      wall = createWall(canvas, { shade: rgb("#5b1430"), lit: rgb("#ffb77d"), rim: rgb("#ff6a4d") }, { leaf: 0.85, focus: 0.0006 });
      if (!wall) return;
      const w = wall;
      run.current = runWall(el, w, () => { const box = el.getBoundingClientRect(); w.paint((x) => paintText(x, text.current!, box)); }, reduced);
      document.fonts.ready.then(() => { if (!gone) { run.current?.start(); el.dataset.wall = "on"; } });
    }, { rootMargin: "80% 0px" });
    near.observe(el);
    return () => { gone = true; near.disconnect(); run.current?.stop(); run.current = null; wall?.destroy(); delete el.dataset.wall; };
  }, [reduced]);
  useEffect(() => { run.current?.repaint(); run.current?.wake(); }, [shown]);

  return (
    <div className="sky" ref={host} aria-hidden>
      <canvas />
      <p ref={text} style={{ "--len": Math.max(longest, 6), "--rows": lines.length } as React.CSSProperties}>{lines.map((l, i) => <span data-line key={i}>{l}</span>)}</p>
    </div>
  );
}

export function Request() {
  const [name, setName] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const done = useRef<HTMLHeadingElement>(null), form = useRef<HTMLFormElement>(null), problemBox = useRef<HTMLParagraphElement>(null), again = useRef(false);
  // Without scripts the form posts straight to Formspree, and the browser does the checking.
  const live = useSyncExternalStore(never, () => true, () => false);
  const field = (n: Field) => ({ name: n, required: true, "aria-invalid": errors[n] ? true : undefined, "aria-describedby": errors[n] ? `${n}-error` : undefined, onInput: () => { if (errors[n]) setErrors((e) => ({ ...e, [n]: undefined })); } });
  const problem = (n: Field) => errors[n] && <span className="field-error" id={`${n}-error`}>{errors[n]}</span>;

  useEffect(() => {
    // The name stays lit on the wall above the thank-you.
    if (status === "sent") { done.current?.focus({ preventScroll: true }); done.current?.closest("section")?.scrollIntoView({ behavior: reducedNow() ? "auto" : "smooth" }); }
    if (status === "idle" && again.current) { again.current = false; (form.current?.elements.namedItem("org") as HTMLElement)?.focus(); }
  }, [status]);
  useEffect(() => { if (error) { problemBox.current?.focus({ preventScroll: true }); problemBox.current?.scrollIntoView({ block: "center" }); } }, [error]);

  return (
    <section className="request" id="request" aria-labelledby="request-title" data-tone="light-on-dark">
      <NameInLight name={name} />
      <div className="request-body">
        <div className="request-say">
          <h2 id="request-title">Request a website</h2>
          <p>Tell us who you are and what you do. A volunteer aims to reply within two business days, then we set up a short call.</p>
          <p>Rather write an email? <a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>{PRIMARY_CONTACT_EMAIL}</a></p>
        </div>
        {status === "sent" ? (
          <div className="sent">
            <h3 ref={done} tabIndex={-1}>Got it. Thank you.</h3>
            <p>We aim to reply within two business days. Keep an eye on your inbox, and your spam folder just in case.</p>
            <button type="button" className="btn" onClick={() => { again.current = true; setName(""); setStatus("idle"); }}>Send another request</button>
          </div>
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
            <div className="wide big-field"><label htmlFor="f-org">Your group’s name</label><input id="f-org" style={{ "--len": Math.max(name.length, 16) } as React.CSSProperties} {...field("org")} maxLength={90} autoComplete="organization" onChange={(e) => setName(e.target.value)} onFocus={(e) => { if (matchMedia("(hover: hover) and (min-width: 900px)").matches && !reducedNow()) e.currentTarget.closest("section")!.scrollIntoView({ behavior: "smooth" }); }} />{problem("org")}</div>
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
