"use client";

import { midSentence } from "./data";
import { useEffect, useRef, useState } from "react";
import { contours, playCall, stopCall, type CallName } from "./calls";

/** Plays a call and draws its shape: pitch as height, loudness as thickness. */
export function Listen({ call, name }: { call: CallName; name: string }) {
  const [playing, setPlaying] = useState(false);
  const head = useRef<SVGRectElement>(null);
  const marks = contours[call];
  const end = Math.max(...marks.map(([s, l]) => s + l));
  const all = marks.flatMap(([, , a, b]) => [a, b]);
  const lo = Math.min(...all) * 0.85, hi = Math.max(...all) * 1.15;
  const y = (f: number) => 92 - ((Math.log(f) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))) * 74;

  useEffect(() => () => stopCall(), []);
  useEffect(() => {
    if (!playing) return;
    const a = head.current?.animate([{ transform: "translateX(0px)" }, { transform: "translateX(400px)" }], { duration: end * 1000 + 50, easing: "linear" });
    return () => a?.cancel();
  }, [playing, end]);

  return (
    <button type="button" className="listen" data-playing={playing || undefined} onClick={() => { if (playing) stopCall(); else { setPlaying(true); playCall(call, () => setPlaying(false)); } }}>
      <svg viewBox="0 0 400 110" aria-hidden preserveAspectRatio="none">
        {marks.map(([s, l, a, b, g], i) => {
          const x1 = (s / end) * 400, x2 = ((s + l) / end) * 400, w = 5 + g * 13;
          return <path key={i} d={`M${x1} ${y(a)}Q${(x1 + x2) / 2} ${y(a) - w} ${x2} ${y(b)}Q${(x1 + x2) / 2} ${y(b) + w} ${x1} ${y(a)}Z`} />;
        })}
        <rect ref={head} x="0" y="0" width="2.5" height="110" style={{ opacity: playing ? 1 : 0 }} />
      </svg>
      <span>{playing ? "Stop" : `Hear the ${midSentence(name)}`}</span>
    </button>
  );
}
