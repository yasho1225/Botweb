"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import type { Poster } from "./data";
import { hex, useInk } from "./ink";
import { inks } from "./data";
import { PosterArt } from "./poster";

/** The finished poster with a handle that slides its two plates apart. */
export function Peel({ poster, children }: { poster: Poster; children: ReactNode }) {
  const [gap, setGap] = useState(0);
  const { a, b } = useInk();
  const name = (id: string) => inks.find((i) => i.id === id)!.name;
  return (
    <>
    <div className="peel" style={{ "--gap": gap / 100, "--a": hex(a), "--b": hex(b) } as CSSProperties}>
      <div className="peel-press"><PosterArt kind={poster.art} words={poster.words} foot={poster.what} title={`${poster.title}, printed in ${name(a).toLowerCase()} and ${name(b).toLowerCase()}`} /></div>
    </div>
    <div className="one-say">{children}
      <label className="pull"><span>Pull the plates apart</span><input type="range" min={0} max={100} value={gap} onChange={(e) => setGap(+e.target.value)} aria-valuetext={gap < 4 ? "Printed together" : gap > 96 ? "Fully apart" : `${gap} percent apart`} /></label>
    </div>
    </>
  );
}
