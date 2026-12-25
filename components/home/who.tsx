"use client";

import { useEffect, useRef, useState } from "react";
import { useGroup } from "./group";
import s from "./who.module.css";

const groups = [
  ["food", "pantries", "pantry", "A volunteer packing paper bags in a food pantry"],
  ["robotics", "teams", "robots", "A student-built competition robot"],
  ["animal", "rescues", "dog", "A happy dog on a leash"],
  ["community", "gardens", "digging", "A hand planting seeds in soil"],
  ["school", "bands", "guitar", "Someone tuning an electric guitar"],
  ["food", "drives", "truck", "Volunteers loading boxes onto a truck"],
  ["youth", "leagues", "huddle", "A team in a huddle before a match"],
] as const;

/** Everyone we build for, one line at a time. The line in the middle of the window opens to show them. */
export function Who() {
  const typed = useGroup().trim();
  const list = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      let best = 0, near = Infinity;
      [...list.current!.children].forEach((li, i) => { const r = li.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < near) { near = d; best = i; } });
      setAt(best);
    };
    const ask = () => { raf ||= requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", ask); };
  }, []);
  return (
    <section id="for" className={s.who} data-tone="dark" aria-labelledby="for-title">
      <h2 id="for-title"><span>We build websites for</span></h2>
      <ul ref={list}>
        {groups.map(([a, b, img, alt], i) => (
          <li key={img} data-at={at === i || undefined}>
            {a} <span className={s.slot}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/people/${img}.webp`} alt={alt} width={1120} height={700} loading="lazy" />
            </span> {b}
          </li>
        ))}
        <li data-at={at === groups.length || undefined} className={s.you}><a href="#start">{typed ? `and ${typed}` : "and yours"}</a></li>
      </ul>
      <p className={s.note}>These are stock photos of the kinds of groups we help, not past clients.</p>
    </section>
  );
}
