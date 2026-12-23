"use client";

import { useEffect, useRef, useState } from "react";
import { look } from "./world";

/** Turns the viewer around a building: a slider, the arrow keys, or a sideways drag anywhere on the field. */
export function Around({ form, name }: { form: number; name: string }) {
  const [deg, setDeg] = useState(0);
  const now = useRef(0);
  const set = (d: number) => { now.current = Math.min(180, Math.max(-180, d)); setDeg(Math.round(now.current)); look(form, now.current); };

  useEffect(() => {
    look(form, now.current);
    let from: number | null = null, start = 0;
    const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest(".stage") && !(e.target as HTMLElement).closest("a, button, input, label")) { from = e.clientX; start = now.current; } };
    const move = (e: PointerEvent) => { if (from !== null && Math.abs(e.clientX - from) > 4) set(start - ((e.clientX - from) / innerWidth) * 260); };
    const up = () => { from = null; };
    addEventListener("pointerdown", down); addEventListener("pointermove", move, { passive: true }); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => { removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- set only touches refs and state setters
  }, [form]);

  return (
    <label className="around" data-press="">
      <span>Walk around it<span className="sr">: {name}</span></span>
      <input type="range" min={-180} max={180} step={5} value={Math.round(deg / 5) * 5} aria-valuetext={deg === 0 ? "The front" : `${Math.abs(deg)} degrees to the ${deg > 0 ? "right" : "left"}`} onChange={(e) => set(Number(e.target.value))} />
    </label>
  );
}
