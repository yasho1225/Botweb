import { ScrollReveal } from "@/components/react-bits/scroll-reveal";

export function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title" data-tone="light-on-dark">
      <h2 id="about-title">Who’s behind it</h2>
      <ScrollReveal className="about-say" baseOpacity={0.34} baseRotation={0}>We’re students who like making websites, and we wanted the practice to do some good where we live. So we find groups worth knowing about and build them something worth looking at.</ScrollReveal>
      <div className="about-notes">
        <p>Everyone at BotWeb is a volunteer. Nobody is paid, nobody is selling you an upgrade, and the only thing we ask in return is that you keep talking to us while we build.</p>
        <p>Meet us on a call before you agree to anything, or look us up first on <a href="https://www.instagram.com/botweb.development/" rel="noopener">Instagram</a> and <a href="https://www.linkedin.com/company/botweb/" rel="noopener">LinkedIn</a>.</p>
      </div>
    </section>
  );
}
