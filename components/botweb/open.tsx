"use client";

import { useName } from "./sign/name";

/** Front of the sign in the morning, then round the back by evening. One tall section, one moving picture. */
export function Open() {
  const { name, setName } = useName();
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("request")!.scrollIntoView({ behavior: still ? "auto" : "smooth" });
    document.getElementById("f-org")?.focus({ preventScroll: true });
  };
  return (
    <div id="open" className="open" data-tone="light">
      <section className="front" aria-labelledby="title">
        <h1 id="title">A free website for <span className="sr">{name.trim() || "your group"}</span></h1>
        <form className="try" onSubmit={go}>
          <label htmlFor="try-name">Type your group’s name</label>
          <input id="try-name" type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={90} autoComplete="organization" enterKeyHint="done" placeholder="Your group" />
          <button type="submit" className="btn">Request a website</button>
          <p>Student volunteers build it. You don’t pay.</p>
        </form>
      </section>
      <section className="behind" id="how" aria-labelledby="how-title">
        <h2 id="how-title" className="sr">How it works</h2>
        <ol>
          <li>Tell us what your group does.</li>
          <li>We design and build the site with you.</li>
          <li>Then it’s yours.</li>
        </ol>
      </section>
    </div>
  );
}
