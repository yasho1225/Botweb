import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { buildings } from "@/components/form-field/data";
import { Materials } from "@/components/form-field/materials";
import { SectionDrawing } from "@/components/form-field/section-drawing";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => buildings.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = buildings.find((x) => x.slug === slug);
  return b ? { title: b.name, description: `${b.lead} A project by Form / Field, a fictional studio made by BotWeb.`, alternates: { canonical: `/form-field/projects/${slug}` }, openGraph: { title: `${b.name} | Form / Field (concept)`, siteName: "BotWeb concept projects", description: b.lead, images: [b.image] } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const i = buildings.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const b = buildings[i];
  const next = buildings[(i + 1) % buildings.length];
  return (
    <article className={`pj pj-${i}`}>
      <header>
        <h1>{b.name}</h1>
        <p>{b.use}. {b.place}.</p>
        <ViewTransition name={`bld-${b.slug}`} share="settle" default="none">
          <div className="pj-hero"><Image src={b.image} alt={b.alt} fill priority sizes="100vw" /></div>
        </ViewTransition>
      </header>
      <p className="pj-lead">{b.lead}</p>
      <figure className="pj-section">
        <SectionDrawing paths={b.section} className="draw" />
        <figcaption>Long section, looking north</figcaption>
      </figure>
      <div className="pj-body">{b.text.map((t) => <p key={t}>{t}</p>)}</div>
      {b.views.map((v, k) => (
        <figure key={v.src} className={`pj-view ${k % 2 ? "alt" : ""}`}>
          <div><Image src={v.src} alt={v.alt} fill sizes="(max-width: 900px) 100vw, 75vw" /></div>
          <figcaption>{v.note}</figcaption>
        </figure>
      ))}
      <section className="walls" aria-labelledby="made-of"><h2 id="made-of">Made of</h2><Materials only={b.materials} /></section>
      <Link href={`/form-field/projects/${next.slug}`} className="pj-next">
        <span>Keep walking</span>
        <strong>{next.name}</strong>
        <SectionDrawing paths={next.section} />
      </Link>
    </article>
  );
}
