"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { PAINTS } from "./art";
import { spots } from "./places";
import { useGrab, useYard, useYardState } from "./yard-view";

const clean = (s: string) => s.replace(/[^\p{Script=Latin}\d !?&.'-]/gu, "").slice(0, 14);

/** Type a word and it is painted across the white court. Move, and paint it again from where you stand. */
export function PaintTool({ full = false, initial = "HELLO", onWord }: { full?: boolean; initial?: string; onWord?: (w: string) => void }) {
  const yard = useYard();
  const { ready, moved } = useYardState();
  const [text, setText] = useState(initial);
  const [color, setColor] = useState<string>(PAINTS[0].hex);
  const [said, setSaid] = useState("");
  const grab = useGrab(true);
  const router = useRouter();
  const id = useId();
  const Title = full ? "h1" : "h2";

  const aimed = useRef<unknown>(null);
  useEffect(() => {
    if (!yard || !ready) return;
    yard.paint("E", { kind: "word", text, color }, aimed.current === yard ? undefined : "spot");
    aimed.current = yard;
  }, [yard, ready, text, color]);
  useEffect(() => { onWord?.(text); }, [text, onWord]);
  useEffect(() => () => { yard?.step({ x: 0, y: 0, z: 0 }, { quick: true }); }, [yard]);
  useEffect(() => { if (yard && ready && full) yard.stand(spots.E); }, [yard, ready, full]);

  const desk = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!yard) return;
    const ro = new ResizeObserver(([e]) => yard.cover(e.borderBoxSize[0].blockSize));
    ro.observe(desk.current!);
    return () => ro.disconnect();
  }, [yard]);

  const art = { kind: "word", text, color } as const;
  const here = () => { yard?.paint("E", art, "here"); setSaid("Painted from where you’re standing. Now go back, or walk on."); };
  const back = () => { yard?.step({ x: 0, y: 0, z: 0 }, { soft: true }); };
  const save = async () => {
    const blob = await yard?.picture();
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `one-eye-shut-${text.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "word"}.png`; a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setSaid("Saved as a picture.");
  };

  return (
    <div className="tool">
      <div className="field" {...grab} />
      <form ref={desk} className="desk" onSubmit={(e) => { e.preventDefault(); if (!full) { sessionStorage.setItem("oes-word", text); router.push("/one-eye-shut/start"); } }}>
        <Title id="t-word">{full ? "Start with a word" : "Your word goes here"}</Title>
        <p>{full ? "Type what people should see. Then walk about, find a better spot and paint it from there." : "Type something and we paint it across the white court. Drag the picture to walk round it."}</p>
        <div className="paint-row">
          <label htmlFor={id}>Your word</label>
          <input id={id} type="text" value={text} maxLength={14} autoComplete="off" spellCheck={false} onChange={(e) => setText(clean(e.target.value).toUpperCase())} />
          <fieldset><legend>Paint</legend>{PAINTS.map((c) => <label key={c.hex} style={{ "--c": c.hex } as React.CSSProperties}><input type="radio" name={`paint-${id}`} checked={color === c.hex} onChange={() => setColor(c.hex)} /><span>{c.name}</span></label>)}</fieldset>
        </div>
        <Stance />
        <div className="row">
          <button type="button" className="btn" disabled={!ready || !moved} onClick={here}>Paint it from here</button>
          <button type="button" className="btn plain" disabled={!moved} onClick={back}>Back to the first spot</button>
          <button type="button" className="btn plain" disabled={!ready} onClick={save}>Save the picture</button>
          {!full && <button type="submit" className="btn plain">Ask us to build it</button>}
          {full && <Link className="btn plain" href="#brief">Fill in the rest</Link>}
        </div>
        <p role="status" className="said">{said}</p>
      </form>
    </div>
  );
}

/** Walking left and right with the keyboard or a thumb. */
function Stance() {
  const yard = useYard();
  const { ready } = useYardState();
  const [x, setX] = useState(0);
  useEffect(() => {
    if (!yard) return;
    return yard.onFrame(() => setX(Math.round(yard.offset.x * 10) / 10));
  }, [yard]);
  const words = Math.abs(x) < 0.05 ? "on the first spot" : `${Math.abs(x).toFixed(1)} metres to the ${x < 0 ? "left" : "right"}`;
  return (
    <label className="stance">
      <span>You’re standing <output>{words}</output></span>
      <input type="range" min={-4.2} max={4.2} step={0.1} value={x} disabled={!ready} aria-label="Where you stand" aria-valuetext={words} onChange={(e) => { const v = Number(e.target.value); setX(v); yard?.step({ x: v, y: yard.offset.y, z: 0 }, { aside: true }); }} />
    </label>
  );
}
