import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ViewTransition } from "react";
import { Closer } from "@/components/form-field/closer";
import { Credit } from "@/components/form-field/credit";
import { buildings, moved } from "@/components/form-field/data";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => [...buildings.map((b) => b.slug), ...Object.keys(moved)].map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = buildings.find((x) => x.slug === slug);
  return b ? { title: b.name, description: `${b.lead} A study by Form / Field, a fictional studio made by BotWeb.`, alternates: { canonical: `/form-field/projects/${slug}` }, openGraph: { title: b.name, description: b.lead, images: [b.house.src] } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (Object.hasOwn(moved, slug)) permanentRedirect(`/form-field/projects/${moved[slug]}`);
  const i = buildings.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const b = buildings[i];
  const next = buildings[(i + 1) % buildings.length];
  return (
    <article>
      <header className={`top top-${b.slug}`}>
        <ViewTransition name={`house-${b.slug}`} share="settle" default="none">
          <div className="top-pic"><Image src={b.house.src} alt={b.house.alt} fill priority sizes="(max-aspect-ratio: 1/1) 240vw, 100vw" /></div>
        </ViewTransition>
        <h1>{b.name}</h1>
        <p className="top-lead">{b.lead}</p>
      </header>
      <div className="study">
        <Closer photo={b.close} />
        <dl>{b.notes.map((n) => <div key={n.title}><dt>{n.title}</dt><dd>{n.text}</dd></div>)}</dl>
        <p className="small">At the top: <Credit photo={b.house} />.</p>
      </div>
      <Link href={`/form-field/projects/${next.slug}`} className="next">
        <Image src={next.ground.src} alt="" fill sizes="100vw" />
        <span>Dig again</span>
        <strong>{next.name}</strong>
      </Link>
    </article>
  );
}
