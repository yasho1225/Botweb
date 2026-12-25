"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Things on a windowsill. Only their shadows are ever seen, so each is one plain outline. */
const things: { word: string; shadow: ReactNode }[] = [
  { word: "food banks", shadow: <><path d="M40 60q80-14 160 0v170q-80 14-160 0z" /><path d="M262 150c-34-26-62 6-52 48 8 34 30 46 52 36 22 10 44-2 52-36 10-42-18-74-52-48z" /><path d="M260 148c-2-20 6-34 22-42l6 8c-12 6-18 16-18 34z" /></> },
  { word: "robotics clubs", shadow: <><path d="M90 92h170v112H90z" /><path d="M168 92V56h14v36z" /><circle cx="175" cy="46" r="15" /><path d="M70 214h210v28H70zM40 112h38v18H58v54H40zM272 112h38v72h-18v-54h-20z" /><g className="hole"><circle cx="138" cy="140" r="16" /><circle cx="212" cy="140" r="16" /><path d="M134 174h82v10h-82z" /></g></> },
  { word: "animal shelters", shadow: <path d="M122 242c-8-40 2-78 26-104-10-14-14-32-10-52l-4-40 28 22c12-4 24-4 36 0l28-22-2 42c4 22-2 40-14 54 30 24 42 58 38 100h22c26 0 38-20 30-46-6-20-2-34 12-34 20 0 30 28 26 54-4 30-26 44-60 44H112c-10 0-6-18 10-18z" /> },
  { word: "garden committees", shadow: <><path d="M120 108h130l12 134H108z" /><path d="M250 150l66-62-8-10 34-22 14 20-30 24-68 92z" /><path d="M120 140c-60-20-84 20-66 58 10 22 30 34 56 36l2-16c-20-2-34-10-42-26-12-26 6-48 50-34z" /><path d="M132 106c0-60 104-60 104 0h-14c0-40-76-40-76 0z" /></> },
  { word: "youth orchestras", shadow: <><path d="M60 128h190c40 0 60-20 84-48v128c-24-28-44-48-84-48H60z" /><path d="M46 122h16v44H46z" /><path d="M120 108h12v20h-12zM150 108h12v20h-12zM180 108h12v20h-12z" /><path d="M104 158c0 74 122 74 122 0h-16c0 50-90 50-90 0z" /></> },
  { word: "neighborhood teams", shadow: <><circle cx="130" cy="164" r="76" /><path d="M224 242l24-120h52l24 120z" /><path d="M244 122h60v-12h-60z" /><g className="hole"><path d="M60 158c40-14 100-14 140 0v9c-40-14-100-14-140 0zM126 90h9v148h-9zM80 106c30 34 30 84 0 118l-7-7c26-30 26-74 0-104zM180 106c-30 34-30 84 0 118l7-7c-26-30-26-74 0-104z" /></g></> },
];

/** Who we help. Each kind of group puts something on the windowsill, and the sun throws its shadow on the wall. */
export function Who() {
  const [at, setAt] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  // On touch screens, whichever name crosses the middle of the window is the one that casts the shadow.
  useEffect(() => {
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setAt(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: "-48% 0px -48% 0px" });
    list.current!.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  return (
    <section className="who" id="who" aria-labelledby="who-title" data-tone="dark-on-light">
      <div className="who-wall">
        <div className="who-soft" aria-hidden><div className="who-light">
          <svg viewBox="0 0 400 290">{things.map((t, i) => <g key={t.word} data-on={i === at || undefined}>{t.shadow}</g>)}</svg>
        </div></div>
        <h2 id="who-title">We want to build for</h2>
        <ul ref={list}>
          {things.map((t, i) => <li key={t.word} data-i={i} data-on={i === at || undefined} onPointerEnter={(e) => { if (e.pointerType === "mouse") setAt(i); }}><span>{t.word}</span></li>)}
          <li className="who-you"><a href="#request">and probably you</a></li>
        </ul>
      </div>
      <div className="fit">
        <div>
          <h3>You’re a good fit if</h3>
          <p>you’re a nonprofit, a school club, a shelter, a food bank or another local group doing something for other people, and one person on your side can answer our questions while we build.</p>
        </div>
        <div>
          <h3>Good to know</h3>
          <p>We’re students, so we take a limited number of projects each semester and can’t say yes to everyone. We’re not the right people for a business site. If you’re not sure which side of the line you’re on, ask. It costs nothing either.</p>
        </div>
      </div>
    </section>
  );
}
