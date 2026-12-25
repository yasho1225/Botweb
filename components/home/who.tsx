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

/** Everyone we build for, one line at a time. The line in the middle of the window parts to show them. */
export function Who() {
  const typed = useGroup().trim();
  const list = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      // One line is always open, so the list never changes height and its own length can say whose turn it is.
      const first = list.current!.firstElementChild!.getBoundingClientRect(), last = list.current!.children[groups.length - 1].getBoundingClientRect();
      // From the moment the section's top meets the window's, until the last line is halfway up it.
      const start = first.top - list.current!.parentElement!.getBoundingClientRect().top, end = window.innerHeight * 0.5 - (last.bottom - first.top);
      const t = (start - first.top) / (start - end);
      setAt(Math.min(groups.length - 1, Math.max(0, Math.floor(t * groups.length))));
    };
    const ask = () => { raf ||= requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", ask); };
  }, []);
  return (
    <section id="for" className={s.who} data-tone="dark" aria-labelledby="for-title">
      <h2 id="for-title">We build websites for</h2>
      <ul ref={list}>
        {groups.map(([a, b, img, alt], i) => (
          <li key={img} data-at={at === i || undefined}>
            <span>{a}</span>{" "}
            <span className={s.slot}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/people/${img}.webp`} srcSet={`/people/${img}.webp 1120w, /people/${img}-1800.webp 1800w`} sizes="(max-width: 899px) 100vw, 60vw" alt={alt} width={1120} height={700} loading="lazy" />
            </span>{" "}
            <span>{b}</span>
          </li>
        ))}
        <li className={s.you}><a href="#start">{typed ? `and ${typed}` : "and yours"}</a></li>
      </ul>
      <p className={s.note}>These are stock photos of the kinds of groups we help, not past clients.</p>
    </section>
  );
}
