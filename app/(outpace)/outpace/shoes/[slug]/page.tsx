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
  return s ? { title: s.name, description: `${s.line} A fictional shoe from a concept brand.`, alternates: { canonical: `/outpace/shoes/${slug}` }, openGraph: { title: s.name, description: s.line, images: [`/outpace/${s.img}-side.webp`] } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const i = shoes.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const s = shoes[i], next = shoes[(i + 1) % shoes.length];
  return (
    <article className="shoe" style={{ "--bg": s.bg, "--ac": s.accent, color: s.ink } as React.CSSProperties}>
      <section className="shoe-top">
        <div className="shoe-name"><a target="_top" href="/work/outpace" className="oh-by">Concept by BotWeb</a><h1>{s.name}</h1></div>
        <div className="shoe-img"><ViewTransition name={`shoe-${s.slug}`} share="sprint" default="none"><Image src={`/outpace/${s.img}-side.webp`} alt={`Side view of the ${s.name} running shoe.`} width={1400} height={803} priority sizes="(max-width: 800px) 100vw, 74vw" /></ViewTransition></div>
        <div className="shoe-say"><p>{s.line}</p><Buy shoe={s} /></div>
      </section>
      <section className="shoe-body">
        <p>{s.story}</p>
        <dl>{s.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
      </section>
      <section className="shoe-under">
        <Image src={`/outpace/${s.sole ? `${s.img}-sole` : `${s.img}-hero`}.webp`} alt={s.sole ? `The tread of the ${s.name}.` : `The ${s.name} tilted forward, showing its flat sole.`} width={1400} height={s.sole ? 900 : 1027} sizes="(max-width: 800px) 110vw, 64vw" />
        <div><h2>Underneath</h2><p>{s.under}</p></div>
      </section>
      <Link href={`/outpace/shoes/${next.slug}`} className="shoe-next" style={{ background: next.bg }}><span>Next<strong>{next.name}</strong></span><Image src={`/outpace/${next.img}-side.webp`} alt="" width={1400} height={803} sizes="50vw" /></Link>
    </article>
  );
}
