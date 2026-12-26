"use client";

import { townLink } from "./town-link";

export function Hero() {
  return (
    <section className="hero stop" data-stop="hero" aria-labelledby="hero-title">
      <div className="pin">
        <h1 id="hero-title">Free websites for people doing good.</h1>
        <p>We’re student volunteers. We put nonprofits, school clubs and community groups on the map, and we don’t charge for it.</p>
        <a className="btn" href="#contact">Get your website</a>
        <button type="button" className="hint" onClick={() => townLink.put()}>Put a building on the map</button>
      </div>
    </section>
  );
}
