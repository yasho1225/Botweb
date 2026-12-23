import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Buy } from "@/components/outpace/buy";
import { shoes } from "@/components/outpace/data";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => shoes.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = shoes.find((x) => x.slug === slug);
  return s ? { title: s.name, description: `${s.line} A fictional shoe from a concept brand.`, alternates: { canonical: `/outpace/shoes/${slug}` }, openGraph: { title: `${s.name} | Outpace (concept)`, siteName: "BotWeb concept projects", description: s.line, images: [`/outpace/${s.photo}.webp`] } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const i = shoes.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const s = shoes[i], next = shoes[(i + 1) % shoes.length];
  return (
    <article>
      <section className="shoe-top">
        <div className="shoe-img"><ViewTransition name={`shoe-${s.slug}`} share="sprint" default="none"><Image src={`/outpace/${s.photo}.webp`} alt={s.alt} width={s.w} height={s.h} priority style={{ objectPosition: s.pos }} sizes="100vw" /></ViewTransition></div>
        <div className="shoe-say"><p>{s.job}<a target="_top" href="/work/outpace" className="by">Concept by BotWeb</a></p><h1>{s.name}</h1><p className="shoe-line">{s.line}</p><Buy shoe={s} /></div>
      </section>
      <section className="shoe-body" aria-label={`About ${s.name}`}>
        <p>{s.story}</p>
        <dl>{s.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
      </section>
      <Link href={`/outpace/shoes/${next.slug}`} className="lane shoe-next"><Image src={`/outpace/${next.photo}.webp`} alt="" width={next.w} height={next.h} style={{ objectPosition: next.pos }} sizes="100vw" /><div className="lane-say"><p>Next: {next.job.toLowerCase()}</p><h2>{next.name}</h2></div></Link>
    </article>
  );
}
