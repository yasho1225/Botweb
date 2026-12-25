"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import s from "./dimmer.module.css";

const streets = [
  ["Church", "11 lamps, all shielded", true], ["Ferry", "8 lamps, on timers", true], ["Tanner", "warm bulbs in every porch", true],
  ["Lower Mill", "6 lamps, 2 taken down", true], ["School", "off after the last bus", true], ["Prospect", "9 of 14 so far", false], ["Elm", "we knock on Saturday", false],
] as const;

/** The list of streets, over the last lamp on one of them. Every finished street takes some of its light away. */
export function Streets() {
  const wrap = useRef<HTMLElement>(null);
  const [off, setOff] = useState<boolean[]>(streets.map(() => false));
  useEffect(() => {
    const read = () => {
      const mid = window.innerHeight * 0.62;
      const li = [...wrap.current!.querySelectorAll("li")];
      const n = li.map((el, i) => streets[i][2] && el.getBoundingClientRect().top < mid);
      setOff((o) => (o.every((v, i) => v === n[i]) ? o : n));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);
  const done = off.filter(Boolean).length;
  return (
    <section ref={wrap} className={s.streets} style={{ "--fog": 1 - done * 0.15 } as React.CSSProperties} aria-labelledby="streets">
      <div className={s.fog} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/dimmer/fog-1200.webp" srcSet="/dimmer/fog-1200.webp 1200w, /dimmer/fog-2400.webp 2400w" sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" alt="" loading="lazy" />
      </div>
      <div className={s.list}>
        <h2 id="streets">Five streets have turned down since spring.</h2>
        <ul>{streets.map(([n, d, ok], i) => <li key={n} data-off={off[i] || undefined}><b>{n}</b><span>{ok ? d : <>still bright, {d}</>}</span></li>)}</ul>
        <p>Live on one that isn’t here? <Link href="/dimmer/your-light">Start with your own light</Link>.</p>
      </div>
    </section>
  );
}
