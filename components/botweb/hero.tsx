import { Board } from "./board";

const tabs = [
  { label: "Why we do it", href: "#mission" },
  { label: "What we make", href: "#work" },
  { label: "How it works", href: "#process" },
  { label: "Questions", href: "#questions" },
  { label: "Start a project", href: "#contact" },
];

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title">We build websites for people doing good.</h1>
      <div className="hero-copy">
        <p>BotWeb is a team of student volunteers. We help nonprofits, school clubs and community groups tell their story online, with a website and, where it helps, an AI chatbot. We don’t charge for our work.</p>
        <div className="hero-act">
          <a href="#contact" className="btn">Start a project</a>
          <a href="#work" className="hero-link">See what we make</a>
        </div>
      </div>
      <Board />
      <nav className="strips" aria-label="On this page">
        {tabs.map((t, i) => (
          <a key={t.label} href={t.href} className="strip" style={{ "--tilt": `${(i % 2 ? 1 : -1) * (1.5 + (i % 3) / 2)}deg` } as React.CSSProperties}><span>{t.label}</span></a>
        ))}
      </nav>
    </section>
  );
}
