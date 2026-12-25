"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { Night } from "@/components/worlds/night";
import s from "./dimmer.module.css";

/** About how many stars a person can make out, from a floodlit lot up to a really dark sky. */
export const starsAt = (light: number) => Math.round((60 * Math.pow(2500 / 60, 1 - light)) / 10) * 10;

/** The whole site in one control. It turns itself down once, then it is yours. */
export function Hero() {
  const reduced = useReduced();
  const [light, setLight] = useState(1);
  const self = useRef<gsap.core.Tween | null>(null);
  useEffect(() => {
    if (reduced) return;
    const o = { v: 1 };
    self.current = gsap.to(o, { v: 0, duration: 4.4, delay: 1, ease: "sine.inOut", onUpdate: () => setLight(o.v) });
    return () => { self.current?.kill(); };
  }, [reduced]);
  return (
    <section className={s.hero}>
      <Night name="Dimmer" live level={light} />
      <h1 className="sr">Dimmer</h1>
      <div className={s.switch}>
        <p>We’re neighbors in a lake town, turning our lights down one street at a time.</p>
        <input
          type="range" min={0} max={100} value={Math.round(light * 100)} aria-label="How bright the town is" aria-valuetext={`Lights at ${Math.round(light * 100)} percent, about ${starsAt(light)} stars`}
          onPointerDown={() => self.current?.kill()} onKeyDown={() => self.current?.kill()}
          onChange={(e) => { self.current?.kill(); setLight(Number(e.target.value) / 100); }}
          style={{ "--at": light } as React.CSSProperties}
        />
        <p className={s.count}><span>Stars out</span><b>about {starsAt(light).toLocaleString("en-US")}</b><span>Lights on</span></p>
      </div>
    </section>
  );
}
