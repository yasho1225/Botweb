import { ScrollReveal } from "@/components/react-bits/scroll-reveal";
import { Print } from "./print";

export function Mission() {
  return (
    <section id="mission" className="mission" aria-labelledby="mission-title">
      <h2 id="mission-title" className="sr-only">What BotWeb does and why</h2>
      <ScrollReveal className="statement" baseRotation={0}>Someone nearby is searching for exactly what your group does. We build the website they find.</ScrollReveal>
      <figure className="mission-photo">
        <Print name="river" alt="People planting grasses at the edge of a river on a bright day." width={1200} height={840} y={0.7} />
        <figcaption>Stock photo by <a href="https://unsplash.com/photos/CxL29J-aM5E" rel="noopener">The Tampa Bay Estuary Program</a>, on Unsplash.</figcaption>
      </figure>
      <div className="mission-text">
        <p>Your site says who you are, what you do and how to join in, in words people actually use. It works on a phone or a laptop, and with a keyboard or a screen reader.</p>
        <p>When it launches, it’s yours. We hand over the files, accounts and documents, train your team to run the site, and cover hosting and domain costs to get you launched.</p>
      </div>
    </section>
  );
}
