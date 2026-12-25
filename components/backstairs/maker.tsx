"use client";

import { useEffect, useRef, useState } from "react";
import { word } from "./letters";
import { radio } from "./radio";
import { shows, type Show, type Voice } from "./shows";
import { useRadio } from "./use-radio";

const tracks: [Voice, string][] = [["kick", "Kick"], ["snare", "Clap"], ["hat", "Hat"], ["bass", "Bass"], ["keys", "Chords"]];
type Mix = { name: string; look: number; bpm: number; grid: Record<Voice, string> };
const start: Mix = { name: "My Show", look: 4, bpm: 112, grid: { kick: "x...x...x...x.x.", snare: "....x.......x...", hat: "..x...x...x...xx", bass: "1..1..1.5.1..8..", keys: "x.....x...x....." } };
const clean = (t: string) => t.replace(/'/g, "’").replace(/[^a-zA-Z’ ]/g, "").slice(0, 14);

function toShow(m: Mix): Show { const like = shows[m.look]; return { ...like, id: `own${m.look}${m.bpm}${m.name}${Object.values(m.grid).join("")}`, name: m.name.trim() || "Untitled", bpm: m.bpm, ...Object.fromEntries(tracks.map(([v]) => [v, m.grid[v] + m.grid[v]])) } as Show; }
const pack = (m: Mix) => new URLSearchParams({ n: m.name, l: String(m.look), t: String(m.bpm), g: tracks.map(([v]) => m.grid[v]).join("") }).toString();
function unpack(hash: string): Mix | null {
  const q = new URLSearchParams(hash.replace(/^#/, "")), g = q.get("g") ?? ""; if (!/^[x.1358]{80}$/.test(g)) return null;
  return { name: clean(q.get("n") ?? "") || "Untitled", look: Math.min(5, Math.max(0, Number(q.get("l")) | 0)), bpm: Math.min(170, Math.max(60, Number(q.get("t")) || 112)), grid: Object.fromEntries(tracks.map(([v], i) => [v, g.slice(i * 16, i * 16 + 16)])) as Mix["grid"] };
}

/** Sixteen steps, five sounds, one name. The link holds the whole show, so nothing has to be saved anywhere. */
export function Maker() {
  const { playing, own } = useRadio(), [mix, setMix] = useState(start), [copied, setCopied] = useState("");
  const title = useRef<SVGSVGElement>(null), grid = useRef<HTMLDivElement>(null), live = useRef(mix);
  const mine = playing && !!own;

  useEffect(() => {
    const m = unpack(location.hash); if (m) { live.current = m; queueMicrotask(() => setMix(m)); }
    radio.updateOwn(toShow(live.current));
    return () => { radio.own = null; radio.stop(); };
  }, []);
  const change = (part: Partial<Mix>) => { const m = { ...live.current, ...part }; live.current = m; setMix(m); setCopied(""); radio.updateOwn(toShow(m)); };
  const press = (v: Voice, i: number) => { const row = [...mix.grid[v]], cur = row[i]; row[i] = v === "bass" ? ({ ".": "1", 1: "5", 5: "8", 8: "3", 3: "." } as Record<string, string>)[cur] : cur === "." ? "x" : "."; change({ grid: { ...mix.grid, [v]: row.join("") } }); };

  useEffect(() => {
    const el = title.current!, lv = new Float32Array(14); let raf = 0;
    const draw = () => {
      const W = el.clientWidth, H = el.clientHeight, t = (live.current.name.trim() || "Untitled"); el.setAttribute("viewBox", `0 0 ${W} ${H}`); radio.levels(14, lv);
      const fit = Math.min(W, H * 0.62 * t.length); el.firstElementChild!.setAttribute("d", word(t, fit, (i) => H * (radio.playing && !matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.5 + 0.5 * lv[Math.floor((i / t.length) * 10)] : 1), H).map((g) => g.d).join(""));
      const s = radio.playing ? (radio.beat - 1) % 16 : -1; grid.current?.querySelectorAll<HTMLElement>("[data-i]").forEach((b) => b.toggleAttribute("data-beat", +b.dataset.i! === s));
      raf = radio.playing ? requestAnimationFrame(draw) : 0;
    };
    const ro = new ResizeObserver(() => { if (!raf) draw(); }); ro.observe(el); draw(); return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [mix, playing]);

  const share = async () => { const url = `${location.origin}${location.pathname}#${pack(mix)}`; history.replaceState(null, "", url); try { await navigator.clipboard.writeText(url); setCopied("Link copied. The show is inside it."); } catch { setCopied("The link is in your address bar. The show is inside it."); } };

  return (
    <section className="m-make">
      <svg ref={title} className="m-title" aria-hidden="true"><path fillRule="evenodd" /></svg>
      <h1 className="sr">Make a show</h1>
      <div className="m-bar">
        <label>Name it <input value={mix.name} onChange={(e) => change({ name: clean(e.target.value) })} maxLength={14} autoComplete="off" /></label>
        <label>Speed <input type="range" min="60" max="170" value={mix.bpm} onChange={(e) => change({ bpm: +e.target.value })} /><output>{mix.bpm}</output></label>
        <fieldset><legend>Sound like</legend>{shows.map((s, i) => <label key={s.id} style={{ background: s.bg, color: s.fg }}><input type="radio" name="look" checked={mix.look === i} onChange={() => change({ look: i })} /><span className="sr">{s.name}</span></label>)}</fieldset>
      </div>
      <div className="m-grid" ref={grid}>
        {tracks.map(([v, n]) => <div key={v} role="group" aria-label={n}><b>{n}</b>{[...mix.grid[v]].map((c, i) => <button key={i} type="button" data-i={i} data-c={c} aria-pressed={c !== "."} aria-label={`${n}, step ${i + 1}${v === "bass" && c !== "." ? `, note ${c}` : ""}`} onClick={() => press(v, i)}><i /></button>)}</div>)}
      </div>
      <p className="m-go"><button type="button" className="b-on" onClick={() => (mine ? radio.stop() : radio.playOwn(toShow(mix)))}>{mine ? "Stop" : "Play it"}</button><button type="button" className="m-text" onClick={share}>Copy a link to it</button><button type="button" className="m-text" onClick={() => change({ grid: Object.fromEntries(tracks.map(([v]) => [v, "................"])) as Mix["grid"] })}>Clear</button><span role="status">{copied}</span></p>
    </section>
  );
}
