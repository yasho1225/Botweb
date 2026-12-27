"use client";

import { useState } from "react";
import { bands } from "./data";
import { Land, Paint } from "./land";
import { toScreen, walk, type Metres, type Species } from "./world";

const C = 650;
const kinds: Species[] = ["deer", "hare", "wolf", "squirrel", "elk", "deer", "cougar", "hare", "deer", "wolf", "squirrel", "elk"];
/** Which of the twelve get over first as traffic falls, so the picture changes in a scattered way and not from the top down. */
const order = [7, 2, 10, 4, 0, 8, 5, 11, 1, 9, 3, 6];
const twelve = kinds.map((species, i) => {
  const y = 7 - i * 4.9, s = 0.7 * Math.sin(i * 2.3);
  const come: Metres[] = [[-62, y + 2 * s], [-48, y - s], [-34, y + s], [-22, y - s]];
  return {
    species,
    cross: walk([...come, [-12, y], [0, y], [12, y], [26, y + 2 * s], [42, y - s], [62, y + 3 * s]], species, C).filter((p) => Math.abs(p.x - 1200) > 146),
    turn: walk([...come, [-13.4, y], [-12.4, y + 1.1], [-14.5, y + 2.1], [-22, y + 2.4], [-30, y + 2.2 + s]], species, C),
    hit: walk([...come, [-12, y]], species, C),
    mark: toScreen([-5.8, 2.1, -2, 5.8][i % 4], y, 0, C),
  };
});
const cars = (v: number) => { const n = 10 ** v; return n < 1000 ? Math.round(n / 50) * 50 : Math.round(n / 500) * 500; };

export function Busy() {
  const [v, setV] = useState(Math.log10(16000));
  const n = cars(v), band = bands.find((b) => n < b.below)!, back = 12 - band.cross - band.hit;
  const fate = twelve.map((_, i) => { const r = order.indexOf(i); return r < band.cross ? "cross" : r < band.cross + band.hit ? "hit" : "turn"; });
  return (
    <Land
      className="busy" label="What a road does"
      picture={{ src: "/crossways/verge.webp", tall: 1300 }}
      share={Math.min(1, 0.04 + ((v - 2.3) / 2.1) ** 2)}
      trails={twelve.map((t, i) => ({ species: t.species, prints: t[fate[i] as "cross" | "hit" | "turn"], pace: 16, wait: i * 25 }))}
      over={<svg className="trails" viewBox="0 0 2400 1300" aria-hidden="true">{twelve.map((t, i) => fate[i] === "hit" && <path key={i} className="mark" d={`M${t.mark[0] - 11} ${t.mark[1] - 11}l22 22m0-22l-22 22`} />)}</svg>}
    >
      <Paint at="6%">SLOW</Paint>
      <div className="l busy-say"><h2>A road is a wall made of cars.</h2><p>Set the traffic. The snow shows what twelve animals do when they reach the edge.</p></div>
      <div className="r busy-set">
        <label htmlFor="cars"><b>{n.toLocaleString("en-US")}</b> cars a day</label>
        <input id="cars" type="range" min={2.3} max={4.4} step={0.01} value={v} onChange={(e) => setV(+e.target.value)} aria-valuetext={`${n.toLocaleString("en-US")} cars a day. ${band.cross} cross, ${band.hit} are hit, ${back} turn back.`} />
        <p className="busy-band">{band.says}</p>
        <dl><div><dt>cross</dt><dd>{band.cross}</dd></div><div><dt>hit</dt><dd>{band.hit}</dd></div><div><dt>turn back</dt><dd>{back}</dd></div></dl>
        <p className="small">A drawing of four traffic bands in the <a href="/crossways/about#sources">Wildlife and Traffic handbook</a>, not a count.</p>
      </div>
    </Land>
  );
}
