"use client";

import { useState } from "react";

const acts = [
  { t: "Turn outdoor lights off by ten", w: "Frogs and moths get their night back." },
  { t: "Leave one leaf blower day a week silent", w: "Birds sing over the top of it. Let them rest." },
  { t: "Drive slowly past water", w: "Road noise carries a long way over a still pond." },
  { t: "Take one walk without headphones", w: "You protect what you have heard." },
  { t: "Keep the boat at idle near shore", w: "Sound travels further underwater than you think." },
  { t: "Ask your town about its loudest road", w: "Quieter surfaces and lower limits both exist." },
];

export function Pledge() {
  const [on, setOn] = useState<number[]>([]);
  const [copied, setCopied] = useState<"yes" | "blocked" | null>(null);
  const list = on.map((i) => `- ${acts[i].t}`).join("\n");
  const quiet = on.length / acts.length;
  return (
    <div className="pledge" style={{ "--q": quiet } as React.CSSProperties}>
      <div className="pledge-wave" aria-hidden>{Array.from({ length: 48 }, (_, i) => <i key={i} style={{ "--a": (0.25 + 0.75 * Math.abs(Math.sin(i * 12.9))).toFixed(3) } as React.CSSProperties} />)}</div>
      <fieldset>
        <legend>What will you turn down?</legend>
        {acts.map((a, i) => (
          <label key={a.t}>
            <input type="checkbox" checked={on.includes(i)} onChange={() => { setCopied(null); setOn((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i])); }} />
            <span><strong>{a.t}</strong><span>{a.w}</span></span>
          </label>
        ))}
      </fieldset>
      <div className="pledge-end">
        <p role="status">{on.length === 0 ? "Pick anything that sounds possible. The noise above will settle as you go." : on.length === acts.length ? "All of it. Listen to that." : `${on.length} ${on.length === 1 ? "thing" : "things"} quieter already.`}</p>
        <button type="button" className="pill" disabled={!on.length} onClick={async () => {
          try { await navigator.clipboard.writeText(`I’m getting quieter:\n${list}`); setCopied("yes"); } catch { setCopied("blocked"); }
        }}>{copied === "yes" ? "Copied" : "Copy my list"}</button>
        <div role="status" className="pledge-list">{copied === "blocked" && <><p>This browser won’t let us copy, so here’s your list to select yourself.</p><pre>{list}</pre></>}</div>
        <small>Your choices stay on this page. Nothing is saved or sent.</small>
      </div>
    </div>
  );
}
