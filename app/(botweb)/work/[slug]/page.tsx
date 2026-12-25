import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { specimenFonts } from "@/app/specimens";
import { Foot } from "@/components/home/foot";
import { Moment } from "@/components/home/moment";
import { Specimen } from "@/components/home/specimen";
import s from "@/components/home/case.module.css";
import { getProject, projects, type ProjectSlug } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  const title = `How we designed ${p.name}`;
  return { title, description: `${p.line} A BotWeb concept project.`, alternates: { canonical: `/work/${p.slug}` }, openGraph: { title, description: p.line, siteName: "BotWeb", images: [`/sites/${p.slug}-2000.webp`] }, twitter: { card: "summary_large_image", title, description: p.line, images: [`/sites/${p.slug}-2000.webp`] } };
}

/** Readable text color for a swatch. */
function on(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#000" : "#fff";
}

/** Each one opens on what it is really about. */
const order: Record<ProjectSlug, ("idea" | "moment" | "color" | "type")[]> = {
  "wild-signal": ["idea", "moment", "color", "type"],
  pantry: ["idea", "moment", "type", "color"],
  afterlight: ["moment", "idea", "type", "color"],
  outpace: ["moment", "idea", "color", "type"],
  "form-field": ["color", "idea", "moment", "type"],
};

export default async function Case({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const own = (q: typeof p) => ({ fontFamily: `var(${q.type[0].cssVar})`, fontWeight: q.type[0].weight });
  const parts = {
    idea: (
      <section className={s.idea} data-tone="dark">
        <h2 className="sr">The idea</h2>
        <p>{p.concept[0]}</p><p>{p.concept[1]}</p>
      </section>
    ),
    moment: <Moment slug={p.slug} />,
    color: (
      <section aria-labelledby="color" data-tone="dark">
        <h2 id="color" className="sr">Colors</h2>
        <ul className={s.ink}>{p.palette.map((c) => <li key={c.hex} style={{ background: c.hex, color: on(c.hex) }}><b>{c.name}</b> <span>{c.hex}</span></li>)}</ul>
      </section>
    ),
    type: (
      <section className={s.type} aria-labelledby="type" data-tone="dark">
        <h2 id="type" className="sr">Typefaces</h2>
        <Specimen type={p.type} />
      </section>
    ),
  };
  return (
    <article className={specimenFonts}>
      <header className={s.top} data-tone="light">
        <Image src={p.cover.src} alt={p.cover.alt} fill priority sizes="100vw" />
        <h1 style={own(p)}>{p.name}</h1>
        <div>
          <p>{p.line} We made the {p.kind.toLowerCase()} up, so nobody hired us for this one.</p>
          <a href={p.href}>Open {p.name}</a>
        </div>
      </header>
      {order[p.slug].map((k) => <Fragment key={k}>{parts[k]}</Fragment>)}
      <section className={s.moves} aria-labelledby="moves" data-tone="light">
        <h2 id="moves">Things to try while you’re there</h2>
        <Image src={`/sites/${p.slug}-tall.webp`} alt={`${p.name} on a phone.`} width={780} height={1688} sizes="(max-width: 899px) 62vw, 24vw" />
        <dl>{p.moves.map((m) => <div key={m.title}><dt>{m.title}</dt><dd>{m.text}</dd></div>)}</dl>
        <p>{p.proves} <a href="/#start">Tell us about yours</a>.</p>
      </section>
      <a className={s.next} href={`/work/${next.slug}`} style={{ background: next.color, color: next.ink }} data-tone={on(next.color) === "#fff" ? "light" : "dark"}>
        <span>Next, </span><strong style={own(next)}>{next.name}</strong>
      </a>
      <Foot />
    </article>
  );
}
