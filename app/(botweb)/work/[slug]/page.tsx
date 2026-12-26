import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { specimenFonts } from "@/app/specimens";
import { EnterLink } from "@/components/botweb/enter-link";
import { LiveFrame } from "@/components/botweb/live-frame";
import { Specimen } from "@/components/botweb/specimen";
import { getProject, projects } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  const title = `How we designed ${p.name}`;
  return { title, description: `${p.line} A BotWeb concept project.`, alternates: { canonical: `/work/${p.slug}` }, openGraph: { title, description: p.line, siteName: "BotWeb", images: [p.cover.src] }, twitter: { card: "summary_large_image", title, description: p.line, images: [p.cover.src] } };
}

/** Readable text color for a swatch. */
function on(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#000" : "#fff";
}

export default async function CaseStudy({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const sheet = { "--sheet": p.color, "--case-ink": p.ink } as React.CSSProperties;
  return (
    <article className={`case ${specimenFonts}`} style={sheet} data-case={p.slug}>
      <header className="case-top" data-tone={on(p.color) === "#fff" ? "dark" : "light"}>
        <ViewTransition name={`case-${p.slug}`} share="unfold" default="none"><div className="case-sheet" /></ViewTransition>
        <div className="case-cover"><Image src={p.cover.src} alt={p.cover.alt} fill priority sizes="(max-width: 800px) 100vw, 62vw" /></div>
        <h1 style={{ fontFamily: `var(${p.type[0].cssVar})`, fontWeight: p.type[0].weight }}>{p.name}</h1>
        <div className="case-say">
          <p>{p.line}</p>
          <EnterLink href={p.href} color={p.color} from=".case-top" className="case-open">Open {p.name}</EnterLink>
          <p className="case-label">Concept project. The {p.kind.toLowerCase()} is fictional. We made it up to show our work.</p>
        </div>
      </header>

      <section className="case-why" data-tone="light" data-ground aria-labelledby="why">
        <h2 id="why" className="sr-only">The idea</h2>
        <p className="statement">{p.concept[0]}</p>
        <p className="lede">{p.concept[1]}</p>
      </section>

      <LiveFrame project={p} />

      <section className="case-ink" data-tone="light" data-ground aria-labelledby="ink">
        <h2 id="ink">Color</h2>
        <ul>{p.palette.map((c) => <li key={c.hex} style={{ background: c.hex, color: on(c.hex) }}><strong>{c.name}</strong><span>{c.hex}</span></li>)}</ul>
      </section>

      <section className="case-type" data-tone="light" data-ground aria-labelledby="type">
        <h2 id="type">Type</h2>
        <Specimen type={p.type} />
      </section>

      <section className="case-moves" data-tone="light" data-ground aria-labelledby="moves">
        <h2 id="moves">Look out for</h2>
        <dl>{p.moves.map((m) => <div key={m.title}><dt>{m.title}</dt><dd>{m.text}</dd></div>)}</dl>
      </section>

      <section className="case-ask" data-tone="dark" data-ground aria-labelledby="ask">
        <h2 id="ask">Want one for your group?</h2>
        <p className="lede">{p.proves} Tell us what your group does and we’ll plan it with you.</p>
        <Link href="/#contact" className="btn">Start a project</Link>
      </section>

      <Link href={`/work/${next.slug}`} className="case-next" data-tone={on(next.color) === "#fff" ? "dark" : "light"} style={{ color: next.ink, "--nav": next.color } as React.CSSProperties}>
        <ViewTransition name={`case-${next.slug}`} share="unfold" default="none"><div className="case-sheet" style={{ background: next.color }} /></ViewTransition>
        <span>Next</span>
        <strong style={{ fontFamily: `var(${next.type[0].cssVar})`, fontWeight: next.type[0].weight }}>{next.name}</strong>
      </Link>
    </article>
  );
}
