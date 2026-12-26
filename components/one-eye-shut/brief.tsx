"use client";

import { useCallback, useEffect, useState } from "react";
import { PaintTool } from "./paint-tool";

const places = ["A shop window", "A stage", "An exhibition", "A street or a square", "Not sure yet"];

/** The tool and the form share one word. Nothing is sent: the studio is invented, and the form says so. */
export function Start() {
  const [word, setWord] = useState("HELLO");
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const take = useCallback((w: string) => setWord(w), []);
  const [initial, setInitial] = useState<string | null>(null);
  useEffect(() => { const w = sessionStorage.getItem("oes-word"); sessionStorage.removeItem("oes-word"); queueMicrotask(() => setInitial((v) => v ?? w ?? "HELLO")); }, []);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), bad: Record<string, string> = {};
    if (!String(f.get("name")).trim()) bad.name = "Tell us who’s asking.";
    if (!/^\S+@\S+\.\S+$/.test(String(f.get("email")))) bad.email = "We need an address like you@example.org.";
    if (!f.get("place")) bad.place = "Pick the closest one. It can change.";
    setErrors(bad);
    const first = Object.keys(bad)[0];
    if (first) { (e.currentTarget.elements.namedItem(first) as HTMLElement | RadioNodeList | null as HTMLElement)?.focus?.(); return; }
    setDone(true);
  };
  const err = (k: string) => errors[k] && <span className="err" id={`e-${k}`}>{errors[k]}</span>;

  return (
    <>
      <section className="stop at-E full">{initial !== null && <PaintTool full initial={initial} onWord={take} />}</section>
      <section id="brief" className="panel white brief" aria-labelledby="brief-t">
        <h2 id="brief-t">Where should it stand?</h2>
        {done ? (
          <div className="done" role="status">
            <p className="big">{word.trim() || "Your picture"}, seen from one spot.</p>
            <p>This is where we’d write back and ask for photographs of the place. One Eye Shut is an invented studio, so nothing was sent and nothing was stored.</p>
            <button type="button" className="btn" onClick={() => setDone(false)}>Change something</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <label><span>What people should see</span><input name="word" value={word} onChange={(e) => setWord(e.target.value)} maxLength={60} /></label>
            <fieldset aria-describedby={errors.place ? "e-place" : undefined}><legend>The place</legend>{places.map((p) => <label key={p}><input type="radio" name="place" value={p} /><span>{p}</span></label>)}{err("place")}</fieldset>
            <label><span>Your name</span><input name="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} />{err("name")}</label>
            <label><span>Your email</span><input name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "e-email" : undefined} />{err("email")}</label>
            <label><span>Anything about the place we should know</span><textarea name="note" rows={4} /></label>
            <button type="submit" className="btn">Send it to the yard</button>
            <p className="small">This is a concept site. The form checks what you type and sends nothing.</p>
          </form>
        )}
      </section>
    </>
  );
}
