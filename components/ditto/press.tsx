"use client";

import { useRef, useState } from "react";
import { posters, type Poster } from "./data";
import { useInk, hex } from "./ink";
import { PosterArt } from "./poster";

const names: Record<Poster["art"], string> = { suns: "Suns", steps: "Stairs", wave: "Tide", eye: "Eye", bird: "Birds", grid: "Board", horn: "Horn", moon: "Moons", knot: "Line" };

/** Set your own words, choose a picture and take the poster home as an SVG. Everything happens in the browser. */
export function Press() {
  const [words, setWords] = useState("Free soup Friday"), [kind, setKind] = useState<Poster["art"]>("suns"), [note, setNote] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const { a, b } = useInk();
  const set = words.trim().split(/\s+/).filter(Boolean).slice(0, 4).map((w) => w.slice(0, 12));
  const save = () => {
    const svg = box.current!.querySelector("svg")!.cloneNode(true) as SVGSVGElement;
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg"); svg.setAttribute("width", "1500"); svg.setAttribute("height", "2160");
    const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
    style.textContent = `.a{fill:${hex(a)};stroke:${hex(a)}}.b{fill:${hex(b)};stroke:${hex(b)};mix-blend-mode:multiply}.plate{stroke-width:0}.stroke{fill:none;stroke-linecap:round}.paper{fill:#fffdf6}.loud{font-family:"Dela Gothic One",Impact,sans-serif;letter-spacing:-.04em}.small{font:600 22px sans-serif}`;
    const sheet = document.createElementNS("http://www.w3.org/2000/svg", "rect"); sheet.setAttribute("width", "500"); sheet.setAttribute("height", "720"); sheet.setAttribute("fill", "#fffdf6");
    svg.prepend(style, sheet);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
    const l = document.createElement("a"); l.href = url; l.download = `${set.join("-").toLowerCase() || "poster"}.svg`; l.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNote("Saved to your downloads.");
  };
  return (
    <div className="press">
      <div className="press-out" ref={box}><PosterArt kind={kind} words={set.length ? set : ["…"]} title={`Your poster: ${set.join(" ")}`} /></div>
      <form onSubmit={(e) => { e.preventDefault(); save(); }}>
        <h1>Print your own</h1>
        <label htmlFor="words">Up to four words</label>
        <input id="words" value={words} maxLength={44} onChange={(e) => { setWords(e.target.value); setNote(""); }} autoComplete="off" />
        <fieldset><legend>Picture</legend><div className="cuts">{posters.map((p) => <label key={p.art}><input type="radio" name="art" checked={kind === p.art} onChange={() => { setKind(p.art); setNote(""); }} /><PosterArt kind={p.art} words={[]} /><span className="sr-only">{names[p.art]}</span></label>)}</div></fieldset>
        <button type="submit">Download the poster</button> <span role="status">{note}</span>
      </form>
    </div>
  );
}
