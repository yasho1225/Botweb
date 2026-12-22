"use client";

import { useState } from "react";
import { changeQty, openBag } from "./bag";
import { sizes, type Shoe } from "./data";

export function Buy({ shoe }: { shoe: Shoe }) {
  const [size, setSize] = useState<string | null>(null);
  const [nudge, setNudge] = useState(false);
  return (
    <form className="buy" onSubmit={(e) => { e.preventDefault(); if (!size) { setNudge(true); (e.currentTarget.elements[1] as HTMLElement).focus(); return; } changeQty(shoe.slug, size, 1); openBag(); }}>
      <fieldset aria-describedby="buy-hint">
        <legend>US size</legend>
        <div>{sizes.map((s) => <label key={s}><input type="radio" name="size" value={s} checked={size === s} onChange={() => { setSize(s); setNudge(false); }} /><span>{s}</span></label>)}</div>
      </fieldset>
      <button type="submit" className="kick">Put it in the bag</button>
      <p id="buy-hint" role="status">{nudge ? "Pick a size first." : "Free, because it isn’t real."}</p>
    </form>
  );
}
