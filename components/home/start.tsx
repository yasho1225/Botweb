"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReduced } from "@/components/shared/use-media";
import { Night } from "@/components/worlds/night";
import { ORG_TYPE_OPTIONS, PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { formspreeUrl, sendRequest } from "@/lib/contact-form";
import { setGroup, useGroup } from "./group";
import s from "./start.module.css";

const required = {
  org: "Add your group’s name.",
  contact: "Add your name.",
  email: "Add your email address.",
  message: "Tell us a little about what it’s for.",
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

/** The first name typed at the top of the page is already in the form, and over the town. */
export function Start() {
  const reduced = useReduced();
  const typed = useGroup();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [seen, setSeen] = useState(false);
  const live = useSyncExternalStore(never, () => true, () => false);
  const wrap = useRef<HTMLElement>(null), done = useRef<HTMLHeadingElement>(null), problem = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (status === "sent") done.current?.focus(); }, [status]);
  useEffect(() => { if (error) { problem.current?.focus({ preventScroll: true }); problem.current?.scrollIntoView({ block: "center" }); } }, [error]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: "0px 0px -35% 0px" });
    io.observe(wrap.current!);
    return () => io.disconnect();
  }, []);
  const field = (name: Field) => ({ name, id: `f-${name}`, required: true, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `e-${name}` : undefined });
  const clear = (name: Field) => { if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined })); };
  const say = (name: Field) => errors[name] && <span className={s.wrong} id={`e-${name}`}>{errors[name]}</span>;
  const name = typed.trim();
  return (
    <section ref={wrap} id="start" className={s.start} data-tone="light" aria-labelledby="start-title">
      <div className={s.sky} aria-hidden><Night name="" live={false} level={status === "sent" || reduced ? 0 : seen ? 0.12 : 1} /></div>
      <div className={s.in}>
        <h2 id="start-title">{name ? <>Let’s make {name} a website</> : <>Let’s make you a website</>}</h2>
        {status === "sent" ? (
          <div className={s.sent}>
            <h3 ref={done} tabIndex={-1}>Got it. Thank you.</h3>
            <p>We aim to reply within two business days. Check your spam folder too, just in case.</p>
            <button type="button" className={s.send} onClick={() => setStatus("idle")}>Write another message</button>
          </div>
        ) : (
          <form
            method="post" action={formspreeUrl() || undefined} noValidate={live}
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
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="sr" aria-hidden />
            <div><label htmlFor="f-org">Your group</label><input {...field("org")} autoComplete="organization" value={typed} onChange={(e) => { setGroup(e.target.value); clear("org"); }} />{say("org")}</div>
            <div><label htmlFor="f-type">Kind of group (optional)</label>
              <select name="orgType" id="f-type" defaultValue=""><option value="">Choose one</option>{ORG_TYPE_OPTIONS.map((o) => <option key={o}>{o}</option>)}</select>
            </div>
            <div><label htmlFor="f-contact">Your name</label><input {...field("contact")} autoComplete="name" onChange={() => clear("contact")} />{say("contact")}</div>
            <div><label htmlFor="f-email">Your email</label><input {...field("email")} type="email" inputMode="email" autoComplete="email" onChange={() => clear("email")} />{say("email")}</div>
            <div className={s.wide}><label htmlFor="f-message">What do you do, and what should a website help with?</label><textarea {...field("message")} rows={3} onChange={() => clear("message")} />{say("message")}</div>
            <div className={`${s.wide} ${s.end}`}>
              <button type="submit" className={s.send} aria-disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send it to us"}</button>
              <p>We only use this to write back to you. <Link href="/privacy">Privacy</Link></p>
            </div>
            <p className={`${s.wide} ${s.fail}`} role="alert" ref={problem} tabIndex={-1}>{error && <>{error} <a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>Email us instead</a></>}</p>
          </form>
        )}
      </div>
      <footer className={s.foot}>
        <p>BotWeb</p>
        <ul>
          <li><a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>{PRIMARY_CONTACT_EMAIL}</a></li>
          <li><a href="https://www.instagram.com/botweb.development/" rel="noopener">Instagram</a></li>
          <li><a href="https://www.linkedin.com/company/botweb/" rel="noopener">LinkedIn</a></li>
        </ul>
        <ul>
          <li><Link href="/privacy">Privacy</Link></li>
          <li><Link href="/terms">Terms</Link></li>
          <li><Link href="/credits">Credits</Link></li>
        </ul>
      </footer>
    </section>
  );
}
