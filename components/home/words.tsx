"use client";

import { useEffect, useRef } from "react";
import s from "./words.module.css";

const text = "BotWeb is a group of students who like making websites and want that work to do some good where we live. We don’t charge. We take on a few projects each semester, so each one gets real attention. All we ask is that you keep talking to us while we build it.";

/** Why we do this, darkening word by word as it is read. */
export function Words() {
  const p = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = p.current!, words = [...el.children] as HTMLElement[];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.reading = "";
    let last = -1;
    const read = () => {
      const r = el.getBoundingClientRect(), h = window.innerHeight;
      const n = Math.round(Math.min(1, Math.max(0, (h * 0.78 - r.top) / (r.height + h * 0.22))) * words.length);
      if (n === last) return;
      last = n;
      words.forEach((w, i) => w.toggleAttribute("data-read", i < n));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);
  return (
    <section className={s.words} data-tone="light">
      <h2 className="sr">Who we are</h2>
      <p ref={p}>{text.split(" ").map((w, i) => <span key={i}>{w} </span>)}</p>
    </section>
  );
}
