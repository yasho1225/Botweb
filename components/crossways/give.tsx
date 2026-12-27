"use client";

import { useState } from "react";
import { Land, Paint } from "./land";

const PRICE = 50, POST = 3; // dollars a meter (a sample price) and meters between posts
const sums = [150, 300, 600, 1500];

/** Money becomes the thing it buys: the fence goes up beside the road as the gift grows. */
export function Give() {
  const [sum, setSum] = useState(300);
  const [monthly, setMonthly] = useState(false);
  const [done, setDone] = useState(false);
  const metres = sum / PRICE;
  return (
    <Land className="give" label="Give a length of fence" share={0.6}>
      <Paint at="47%">KEEP OFF</Paint>
      <div className="fence" aria-hidden="true" style={{ height: `calc(${Math.min(120, metres * 1.6) * 10.725}px * var(--k))` }}><div /></div>
      <div className="l give-say"><h1>Give a length of fence.</h1><p>A bridge without a fence does very little. The fence is the plain part nobody photographs, and it is what brings animals to the door.</p><p className="small">Sample price: ${PRICE} for a meter, with a post every {POST} meters. The drawing is stretched so you can see small gifts.</p></div>
      <form className="r give-form" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
        <p className="give-sum" aria-live="polite"><b>{metres % 1 ? metres.toFixed(1) : metres} meters</b> of fence{monthly ? " every month" : ""}</p>
        <fieldset className="sums"><legend>How much?</legend>{sums.map((s) => <button type="button" key={s} aria-pressed={sum === s} onClick={() => { setSum(s); setDone(false); }}>${s.toLocaleString("en-US")}</button>)}</fieldset>
        <label htmlFor="sum">Or slide to an amount: <b>${sum.toLocaleString("en-US")}</b></label>
        <input id="sum" type="range" min={50} max={3000} step={50} value={sum} onChange={(e) => { setSum(+e.target.value); setDone(false); }} aria-valuetext={`$${sum}, ${metres} meters of fence`} />
        <label className="tick"><input type="checkbox" checked={monthly} onChange={(e) => { setMonthly(e.target.checked); setDone(false); }} />Give this every month</label>
        <button className="plate">Give ${sum.toLocaleString("en-US")}{monthly ? " a month" : ""}</button>
        <p role="status" className="says">{done ? "Thank you for trying it. This is a concept site: no payment was taken and nothing was sent." : ""}</p>
      </form>
    </Land>
  );
}
