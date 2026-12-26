export function Hero() {
  return (
    <section className="hero stop" data-stop="hero" aria-labelledby="hero-title">
      <div className="pin">
        <h1 id="hero-title">Free websites for people doing good.</h1>
        <div className="hero-foot">
          <p>We’re student volunteers. We put nonprofits, school clubs and community groups on the map.</p>
          <a className="btn" href="#contact">Get your website</a>
        </div>
        <p className="hint">Click any building to put it on the map.</p>
      </div>
    </section>
  );
}
