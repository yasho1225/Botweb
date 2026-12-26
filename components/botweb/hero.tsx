"use client";

import { useEffect, useState } from "react";
import { townLink } from "./town-link";

export function Hero() {
  const [put, setPut] = useState({ name: "", count: 0 });
  useEffect(() => { townLink.onPut = (name, count) => setPut({ name, count }); return () => { townLink.onPut = () => {}; }; }, []);
  return (
    <section className="hero stop" data-stop="hero" aria-labelledby="hero-title">
      <div className="pin">
        <h1 id="hero-title">Free websites for people doing good.</h1>
        <p>We’re student volunteers. We put nonprofits, school clubs and community groups on the map, and we don’t charge for it.</p>
        <a className="btn" href="#contact">Get your website</a>
        {/* What the town is, in one line, and the way to try it. A click on any building does the same. */}
        <div className="try">
          <p aria-live="polite">{put.count ? <>{put.name ? <><b>{put.name}</b> can be found now.</> : <>Back off the map.</>} {put.count > 1 && `That’s ${put.count}.`}</> : <>Every pale building is a group nobody can find online.</>}</p>
          <button type="button" onClick={() => townLink.put()}><i aria-hidden />{put.count ? "Put another on the map" : "Put one on the map"}</button>
        </div>
        <span className="found" data-found aria-hidden><b /></span>
      </div>
    </section>
  );
}
