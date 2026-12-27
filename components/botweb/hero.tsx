import { groups } from "./groups";

/** The first three stops of the page, all of them in front of the one picture of the town (town.tsx). */
export function Hero() {
  return (
    <section className="stop hero" data-stop="hero" data-live aria-labelledby="hero-title">
      <div className="hold">
        {/* The first two words stand behind the hill, so they are drawn there (town.tsx). Here they are said. */}
        <h1 id="hero-title"><span className="sr-only">Free websites </span>for people doing good.</h1>
        <p className="lede">We’re student volunteers. We put nonprofits, school clubs and community groups on the map, and we don’t charge for it.</p>
        <a className="btn" href="#contact">Get your website</a>
      </div>
    </section>
  );
}

export function Late() {
  return (
    <section id="mission" className="stop late" data-stop="late" aria-labelledby="mission-title">
      <div className="hold">
        <h2 id="mission-title" className="words"><span>You close at five.</span> <span data-second>Your website doesn’t.</span></h2>
        <p className="lede" data-second>Somebody nearby is looking for exactly what your group does. We make sure they find you, at any hour.</p>
        <p className="clock" aria-hidden data-clock>5:00 pm</p>
      </div>
    </section>
  );
}

export function Who() {
  return (
    <section id="who" className="stop who" data-stop="who" aria-labelledby="who-title">
      <div className="hold">
        <h2 id="who-title" className="words"><span className="sr-only">We put food banks, school clubs, shelters and community groups on the map.</span><span aria-hidden><span>We put</span> <span className="swap">{groups.map((g, i) => <span key={g.name} data-group={i} data-on={i === 0 || undefined}>{g.name}</span>)}</span> <span>on the map.</span></span></h2>
        <ul className="swap lede">{groups.map((g, i) => <li key={g.name} data-group={i} data-on={i === 0 || undefined}><span className="sr-only">{g.name}: </span>{g.text}</li>)}</ul>
      </div>
    </section>
  );
}
