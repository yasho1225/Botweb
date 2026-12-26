import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ways } from "@/components/crossways/data";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ways.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const w = ways.find((x) => x.slug === slug);
  return w ? { title: w.short, description: `${w.line} ${w.users}. A concept site by BotWeb.`, alternates: { canonical: `/crossways/crossings/${slug}` } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const i = ways.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const w = ways[i], next = ways[(i + 1) % ways.length];
  return (
    <article className="crossing">
      <div className="crossing-pic"><Image src={`/crossways/way-${w.slug}.webp`} alt={w.alt} width={2000} height={1000} unoptimized priority /></div>
      <h1>{w.short}</h1>
      <div className="crossing-body">
        <p className="lead">{w.line}</p>
        <div>{w.body.map((p) => <p key={p}>{p}</p>)}<p className="small">Source: <a href={w.source.href}>{w.source.text}</a></p></div>
        <dl>{w.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
      </div>
      {w.camera && <figure><Image src={w.camera.src} alt={w.camera.alt} width={w.camera.w} height={w.camera.h} unoptimized loading="lazy" /><figcaption>{w.camera.caption} <a href={w.camera.href}>See the original</a>.</figcaption></figure>}
      <p className="acts"><Link className="plate" href={`/crossways/crossings/${next.slug}`}>Next: {next.short.toLowerCase()}</Link><Link className="text" href="/crossways#up">All three on one road</Link></p>
    </article>
  );
}
