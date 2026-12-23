import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Studio", description: "How Form / Field, a fictional architecture studio made by BotWeb, works through a year: dig, draw, build, leave.", alternates: { canonical: "/form-field/studio" } };

const seasons = [
  { name: "Spring", text: "We walk the site until we stop noticing it. Then we dig, and look at what is there." },
  { name: "Summer", text: "We draw in section before we draw in plan. If it doesn’t meet the ground well, nothing above matters." },
  { name: "Autumn", text: "We build a corner at full size and leave it out in the rain. It always teaches us something." },
  { name: "Winter", text: "We build the rest, slowly, with the people who will look after it." },
];

export default function Page() {
  return (
    <div className="studio">
      <h1>We would rather build less, and mean it.</h1>
      <div className="studio-img"><Image src="/form-field/orchard-b.webp" alt="Benches under timber vaults, lit from the side by low sun." fill priority sizes="(max-aspect-ratio: 4/5) 250vw, 100vw" /></div>
      <p className="pj-lead">Form / Field takes on one building at a time. A project lasts about a year, and follows the weather.</p>
      <ol className="seasons">{seasons.map((s) => <li key={s.name}><h2>{s.name}</h2><p>{s.text}</p></li>)}</ol>
      <section className="studio-end">
        <p>There’s no inquiry form here, because there’s no studio. If you run a nonprofit or a club and want a website made with this much care, that part is real.</p>
        <a href="/#contact">Start a project with BotWeb</a>
        <Link href="/form-field">Back to the section</Link>
      </section>
    </div>
  );
}
