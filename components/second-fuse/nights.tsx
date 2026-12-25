"use client";

import { useSyncExternalStore } from "react";

let cache = "";
/** The next three second-and-fourth Tuesdays, from the visitor’s own calendar. */
function dates() {
  const out: string[] = [], now = new Date();
  for (let i = 0; out.length < 3 && i < 70; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i), n = Math.ceil(d.getDate() / 7); if (d.getDay() === 2 && (n === 2 || n === 4)) out.push(d.toLocaleDateString("en-US", { month: "short", day: "numeric" })); }
  const s = out.join("|"); if (s !== cache) cache = s; return cache;
}
const what = ["Things that plug in", "Things with zippers", "Bikes and other wheels"];

export function Nights() {
  const list = useSyncExternalStore(() => () => {}, dates, () => "").split("|");
  return <ul className="f-nights">{what.map((w, i) => <li key={w}><b>{list[i] || "Tuesday"}</b><span>{w}</span></li>)}</ul>;
}
