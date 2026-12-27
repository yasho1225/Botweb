"use client";

import { useEffect, useState } from "react";
import { townLink } from "./town-link";

export function Hero() {
  const [put, setPut] = useState({ name: "", count: 0, all: false });
  useEffect(() => { townLink.onPut = (name, count, all) => setPut({ name, count, all }); return () => { townLink.onPut = () => {}; }; }, []);
  return (
    <section className="hero stop" data-stop="hero" data-live aria-labelledby="hero-title">
      <div className="pin">
        <h1 id="hero-title">Free websites for people doing good.</h1>
        <p>We’re student volunteers. We put nonprofits, school clubs and community groups on the map, and we don’t charge for it.</p>
        <div className="deck">
          <a className="btn" href="#contact">Get your website</a>
          {/* What the town is, in one line, and the way to try it. A click on a building does the same. */}
          <div className="try">
            <p aria-live="polite">{put.count ? <>{put.name ? <><b>{put.name}</b> can be found now.</> : <>Back off the map.</>} {put.all ? "That’s everybody." : put.count > 1 && `That’s ${put.count}.`}</> : <>Every dark building is a group nobody can find online.</>}</p>
            <button type="button" onClick={() => townLink.put()}><svg viewBox="0 0 20 20" aria-hidden><path d="M3 18V8.6L10 3l7 5.6V18H12v-5.4H8V18Z" /></svg><span>{put.all ? "Start again" : put.count ? "Put another one on" : "Put one on the map"}</span></button>
          </div>
        </div>
      </div>
    </section>
  );
}
