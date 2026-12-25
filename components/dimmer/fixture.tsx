"use client";

import { useEffect, useState } from "react";
import { starsAt } from "./hero";
import s from "./dimmer.module.css";

const choices = [
  { id: "shield", q: "Which way does it shine?", no: "Every way", yes: "Down", buy: "A fully shielded fixture. Look for “full cutoff” on the box: from the side, you shouldn’t see the bulb.", why: "Light that goes sideways and up helps nobody walk." },
  { id: "warm", q: "What color is the bulb?", no: "Cool white", yes: "Amber", buy: "A bulb marked 2200K. Anything up to 3000K is a good start.", why: "Blue light scatters much more in the air, so white bulbs brighten the sky." },
  { id: "low", q: "How bright is it?", no: "Like a parking lot", yes: "Enough for keys", buy: "A bulb of about 450 lumens, instead of 1600.", why: "Eyes get used to the dark. Glare is what hides the step." },
  { id: "timer", q: "When is it on?", no: "All night", yes: "When you’re there", buy: "A motion sensor set to switch off after two minutes.", why: "The best light is one that’s off when nobody needs it." },
] as const;
type Id = (typeof choices)[number]["id"];

/** One lamp on one road. Each answer changes the picture and the shopping list. */
export function Fixture() {
  const [on, setOn] = useState<Record<Id, boolean>>({ shield: false, warm: false, low: false, timer: false });
  const [lit, setLit] = useState(true);
  // With a sensor, the lamp waits a moment, then goes off until something moves.
  useEffect(() => {
    if (!on.timer) return;
    let id = setTimeout(() => setLit(false), 1600);
    const move = () => { setLit(true); clearTimeout(id); id = setTimeout(() => setLit(false), 2600); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("keydown", move);
    return () => { clearTimeout(id); setLit(true); window.removeEventListener("pointermove", move); window.removeEventListener("keydown", move); };
  }, [on.timer]);
  const waste = 1 - (on.shield ? 0.42 : 0) - (on.warm ? 0.18 : 0) - (on.low ? 0.2 : 0) - (on.timer ? 0.2 : 0);
  const power = on.low ? 0.62 : 1;
  const picks = choices.filter((c) => on[c.id]);
  const src = (n: string) => ({ src: `/dimmer/road-${n}-1100.webp`, srcSet: `/dimmer/road-${n}-1100.webp 1100w, /dimmer/road-${n}-2000.webp 2000w`, sizes: "(max-aspect-ratio: 3/2) 150vh, 100vw", alt: "" });
  return (
    <>
      <section className={s.lamp} data-shield={on.shield || undefined} data-warm={on.warm || undefined} style={{ "--stars": 0.05 + 0.95 * Math.pow(1 - waste, 1.3), "--power": lit ? power : 0, "--haze": lit ? waste * power : 0 } as React.CSSProperties}>
        <div className={s.road} aria-hidden>
          {/* eslint-disable @next/next/no-img-element */}
          <img {...src("unlit")} /><img {...src("stars")} className={s.above} />
          <img {...src("cool")} className={s.cool} /><img {...src("warm")} className={s.amber} />
          {/* eslint-enable @next/next/no-img-element */}
          <i /><b />
        </div>
        <div className={s.ask}>
          <h1 className="big">Fix one light tonight</h1>
          <form onSubmit={(e) => e.preventDefault()}>
            {choices.map((c) => (
              <fieldset key={c.id}>
                <legend>{c.q}</legend>
                {[false, true].map((v) => (
                  <label key={String(v)}><input type="radio" name={c.id} checked={on[c.id] === v} onChange={() => setOn((o) => ({ ...o, [c.id]: v }))} /><span>{v ? c.yes : c.no}</span></label>
                ))}
              </fieldset>
            ))}
          </form>
          <p role="status">{waste > 0.99 ? "With this lamp you can see about 60 stars from the road." : waste < 0.01 ? "That’s it. About 2,500 stars, and you can still find your keys." : `Now about ${starsAt(waste).toLocaleString("en-US")} stars.`}</p>
        </div>
      </section>
      <section className={s.shop} aria-labelledby="shop">
        <h2 id="shop" className="big">What to bring home from the hardware store</h2>
        {picks.length ? (
          <>
            <ul>{picks.map((c) => <li key={c.id}><b>{c.buy}</b><span>{c.why}</span></li>)}</ul>
            <button type="button" onClick={() => window.print()}>Print this list</button>
          </>
        ) : <p>Change something about the lamp above and it turns up here.</p>}
      </section>
    </>
  );
}
