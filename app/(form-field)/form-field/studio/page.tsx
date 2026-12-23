import type { Metadata } from "next";
import Image from "next/image";
import { photographs, room } from "@/components/form-field/data";

export const metadata: Metadata = { title: "Studio", description: "How Form / Field, a fictional architecture studio made by BotWeb, works through a year: dig, draw, test, build.", alternates: { canonical: "/form-field/studio" } };

const seasons = [
  { name: "Spring", text: "We walk the site until we stop noticing it. Then we dig." },
  { name: "Summer", text: "We draw how it meets the ground. The rest can wait." },
  { name: "Autumn", text: "We build one corner and leave it out in the rain." },
  { name: "Winter", text: "We build the rest, with the people who will look after it." },
];

export default function Page() {
  return (
    <>
      <header className="top top-studio">
        <div className="top-pic"><Image src={room.src} alt={room.alt} fill priority sizes="(max-aspect-ratio: 1/1) 240vw, 100vw" /></div>
        <h1>We would rather build less, and mean it.</h1>
        <p className="top-lead">One building at a time. One year each.</p>
      </header>
      <ol className="seasons">{seasons.map((s) => <li key={s.name}><h2>{s.name}</h2><p>{s.text}</p></li>)}</ol>
      <section className="real">
        <p>There is no studio behind this page. If you run a nonprofit or a club and want a website made with this much care, that part is real.</p>
        <a href="/#contact">Start a project with BotWeb</a>
      </section>
      <section className="photos" id="photographs" aria-labelledby="photos-title">
        <h2 id="photos-title">The photographs</h2>
        <p>Every picture is a real place, used under the Unsplash License. Form / Field is made up, so it built none of them. The opening sets two of them together, a hut in Iceland above a cut bank of earth, and the thatchers are flipped left to right. All of them are cropped, graded and lightly retouched.</p>
        <ul>{photographs.map((p) => <li key={p.src}><a href={p.url} target="_blank" rel="noreferrer">{p.note} <span>{p.by}</span></a></li>)}</ul>
      </section>
    </>
  );
}
