"use client";

import { useEffect } from "react";
import { clock } from "./shows";
import { useRadio } from "./use-radio";

/** Stays at the bottom of every page, and paints the whole site in the colors of whatever is on. */
export function Player() {
  const radio = useRadio(), { show, playing } = radio;
  useEffect(() => { radio.tuneToNow(); }, [radio]);
  useEffect(() => { const r = document.documentElement.style; r.setProperty("--bg", show.bg); r.setProperty("--fg", show.fg); document.querySelector('meta[name="theme-color"]')?.setAttribute("content", show.bg); }, [show.bg, show.fg]);
  return (
    <aside className="b-player" aria-label="Player">
      <button type="button" onClick={() => radio.toggle()} aria-label={playing ? "Turn the radio off" : "Turn the radio on"}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M5 4h5v16H5zM14 4h5v16h-5z" /> : <path d="M5 3l16 9-16 9z" />}</svg>
      </button>
      <p><b>{show.name}</b><span>{radio.own ? "your own show" : `${clock(show.from)} to ${clock(show.to)}`}</span></p>
      <label><span className="sr">Volume</span><input type="range" min="0" max="1" step="0.02" defaultValue="0.8" onChange={(e) => radio.setVolume(+e.target.value)} /></label>
    </aside>
  );
}
