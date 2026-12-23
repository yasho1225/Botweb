"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { buildings } from "./data";
import { look, makeRoom } from "./world";

/** The opening. Scrolling, the numbers and the arrow keys all choose what the field builds. */
export function Drawer() {
  const root = useRef<HTMLDivElement>(null), tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const el = root.current!;
    const read = () => {
      const run = el.offsetHeight - innerHeight, far = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / run));
      setNow(Math.round(far * (buildings.length - 1)));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);
  useEffect(() => { look(buildings[now].form); makeRoom(); }, [now]);

  const go = (i: number, focus = false) => {
    const el = root.current!, n = (i + buildings.length) % buildings.length;
    window.scrollTo({ top: el.offsetTop + ((el.offsetHeight - innerHeight) * n) / (buildings.length - 1), behavior: "instant" });
    setNow(n);
    if (focus) tabs.current[n]?.focus({ preventScroll: true });
  };
  const keys = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: now + 1, ArrowDown: now + 1, ArrowLeft: now - 1, ArrowUp: now - 1, Home: 0, End: -1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); go(to, true);
  };

  return (
    <div className="drawer" ref={root}>
      <div className="stage">
        <h1 data-gone={now > 0 || undefined}><span data-press={now > 0 ? undefined : "lines"}>Buildings for places that don’t exist.</span></h1>
        <div className="says">
          {buildings.map((b, i) => (
            <div key={b.slug} role="tabpanel" id={`p-${b.slug}`} aria-labelledby={`t-${b.slug}`} className="say" data-on={i === now || undefined} data-first={i === 0 || undefined}>
              <h2><span data-press={i === now ? "lines" : undefined}>{b.name}</span></h2>
              <div data-press={i === now ? "" : undefined}>
                <p>{b.lead}</p>
                <Link href={`/form-field/projects/${b.slug}`}>Walk around it<span className="sr">: {b.name}</span></Link>
              </div>
            </div>
          ))}
        </div>
        <div className="pick" role="tablist" aria-label="Buildings" onKeyDown={keys} data-press="">
          {buildings.map((b, i) => (
            <button key={b.slug} ref={(e) => { tabs.current[i] = e; }} type="button" role="tab" id={`t-${b.slug}`} aria-controls={`p-${b.slug}`} aria-selected={i === now} tabIndex={i === now ? 0 : -1} onClick={() => go(i)}>{i + 1}<span className="sr">: {b.name}</span></button>
          ))}
        </div>
      </div>
    </div>
  );
}
