"use client";

import { useEffect, useState } from "react";
import film from "@/lib/film.json";
import { kindOf } from "./kinds";
import { townLink } from "./town-link";

type Shot = keyof typeof film;
const pct = (v: number) => `${v * 100}%`;

/**
 * The first view: the town across still water at five in the evening, path traced in Blender (tools/town/film.py).
 * Every building that can be put on the map has its own light, rendered on its own and added to the picture, so its
 * windows, the wall around them and the reflection in the water all come on together, as real light would.
 */
export function Film() {
  const [shot, setShot] = useState<Shot | null>(null);
  const [on, setOn] = useState<number[]>([]);
  const [over, setOver] = useState(0);

  useEffect(() => {
    const tall = matchMedia("(max-aspect-ratio: 95/100)");
    const pick = () => setShot(tall.matches ? "tall" : "wide");
    pick();
    tall.addEventListener("change", pick);
    return () => tall.removeEventListener("change", pick);
  }, []);

  const toggle = (id: number) => setOn((was) => (was.includes(id) ? was.filter((q) => q !== id) : [...was, id]));
  const latest = on.at(-1) ?? 0;
  useEffect(() => {
    // The next one that is inside the window: a narrow phone sees less of the town than a tablet does.
    const next = () => film[shot ?? "wide"].lights.find((l) => {
      const r = document.querySelector(`[data-spot="${l.id}"]`)?.getBoundingClientRect();
      return r && !on.includes(l.id) && r.left + r.width / 2 > innerWidth * 0.08 && r.left + r.width / 2 < innerWidth * 0.92;
    });
    townLink.mine = new Set(on);
    townLink.onPut(latest ? kindOf(latest) : "", on.length, !!on.length && !next());
    townLink.wake();
    townLink.put = () => { const free = next(); if (free) toggle(free.id); else setOn([]); };
    return () => { townLink.put = () => {}; };
  }, [on, latest, shot]);

  const lights = shot ? film[shot].lights : [];
  const named = lights.find((l) => l.id === (over || latest));
  return (
    <div className="film" data-film aria-hidden>
      <div className="film-in">
        <picture>
          <source media="(max-aspect-ratio: 95/100)" srcSet="/botweb/film/tall-s.webp 860w, /botweb/film/tall.webp 1320w" sizes="max(100vw, 66vh)" />
          <img className="film-shot" src="/botweb/film/wide.webp" srcSet="/botweb/film/wide-s.webp 1600w, /botweb/film/wide.webp 2560w" sizes="max(100vw, 178vh)" alt="" fetchPriority="high" />
        </picture>
        {shot && [1, 2].map((k) => <img key={shot + k} className="film-water" src={`/botweb/film/${shot}-water-${k}.webp`} alt="" style={{ top: pct(film[shot].water) }} />)}
        {shot && lights.map((l) => (
          <img key={shot + l.id} className="film-light" data-on={on.includes(l.id) || undefined} src={`/botweb/film/${shot}-${l.id}.webp`} alt=""
            style={{ left: pct(l.box[0]), top: pct(l.box[1]), width: pct(l.box[2]), height: pct(l.box[3]) }} />
        ))}
        {lights.map((l) => (
          <button key={l.id} type="button" tabIndex={-1} className="film-spot" data-spot={l.id} onClick={() => toggle(l.id)}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") setOver(l.id); }} onPointerLeave={() => setOver(0)}
            style={{ left: pct(l.spot[0]), top: pct(l.spot[1]), width: pct(l.spot[2]), height: pct(l.spot[3]) }} />
        ))}
      </div>
      <div className="film-in film-tags">
        {named && <span key={named.id} className="found" data-mine={on.includes(named.id) || undefined} data-left={named.spot[0] > (shot === "tall" ? 0.6 : 0.78) || undefined} style={shot === "wide" && named.spot[0] < 0.3 && named.spot[2] > 0.15 ? { left: pct(named.spot[0] + named.spot[2]), top: pct(named.spot[1] + 0.05) } : { left: pct(named.spot[0] + named.spot[2] / 2), top: pct(named.spot[1]) }}><b>{on.includes(named.id) ? kindOf(named.id) : "Put this one on the map"}</b></span>}
      </div>
    </div>
  );
}
