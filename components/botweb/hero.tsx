import { ExampleSite } from "./example-site";

const tabs = [
  { label: "Why we do it", href: "#mission" },
  { label: "How it works", href: "#process" },
  { label: "What we make", href: "#work" },
  { label: "Questions", href: "#questions" },
  { label: "Start a project", href: "#contact" },
];

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title">Websites for nonprofits, built by student volunteers.</h1>
      <div className="hero-copy">
        <p>BotWeb designs, builds and launches websites for nonprofits, school clubs and community groups. You tell us what you do. We make it easy for people to find you. We don’t charge for our work.</p>
        <div className="hero-act">
          <a href="#contact" className="btn">Start a project</a>
          <a href="#work" className="hero-link">See what we make</a>
        </div>
      </div>
      <ExampleSite />
      <nav className="strips" aria-label="On this page">
        {tabs.map((t, i) => (
          <a key={t.label} href={t.href} className="strip" style={{ "--tilt": `${(i % 2 ? 1 : -1) * (1.5 + (i % 3) / 2)}deg` } as React.CSSProperties}><span>{t.label}</span></a>
        ))}
      </nav>
    </section>
  );
}
