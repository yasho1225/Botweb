import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { species } from "@/components/wild-signal/data";
import { Listen } from "@/components/wild-signal/listen";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => species.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = species.find((x) => x.slug === slug);
  return s ? { title: s.name, description: `${s.short} Hear a sketch of its call and see what noise does to it. A BotWeb concept site.`, alternates: { canonical: `/wild-signal/species/${slug}` }, openGraph: { title: `${s.name} | Wild Signal (concept)`, siteName: "BotWeb concept projects", description: s.short, images: [s.image] } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const i = species.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const s = species[i];
  const next = species[(i + 1) % species.length];
  return (
    <article className="sp">
      <header>
        <ViewTransition name={`sp-${s.slug}`} share="surface" default="none">
          <div className="sp-hero"><Image src={s.image} alt={s.alt} fill priority sizes="(max-aspect-ratio: 4/5) 250vw, 100vw" style={{ objectPosition: s.pos }} /></div>
        </ViewTransition>
        <h1>{s.name}</h1>
        <a target="_top" href="/work/wild-signal" className="wh-by">Concept by BotWeb</a>
        <p className="sp-latin"><i>{s.latin}</i></p>
      </header>
      <div className="sp-call"><p>{s.short}</p><Listen call={s.call} name={s.name} /></div>
      <div className="sp-story">
        <div className="sp-second"><Image src={s.second.src} alt={s.second.alt} fill sizes="(max-width: 900px) 100vw, 45vw" /></div>
        <div>{s.story.map((t) => <p key={t}>{t}</p>)}<p className="sp-src">Source: <a href={s.source.href} rel="noopener">{s.source.label}</a>. {s.credit}.</p></div>
      </div>
      <div className="sp-two">
        <section><h2>What drowns it out</h2><p>{s.drowned}</p></section>
        <section><h2>What helps</h2><p>{s.helps}</p></section>
      </div>
      <Link href={`/wild-signal/species/${next.slug}`} className="sp-next"><span>Next on the dial</span><strong>{next.name}</strong></Link>
    </article>
  );
}
