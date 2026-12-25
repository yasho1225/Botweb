import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { clock, exhibitions } from "@/components/afterlight/data";
import { Approach } from "@/components/afterlight/approach";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => exhibitions.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const e = exhibitions.find((x) => x.slug === slug);
  if (!e) return {};
  return { title: e.title, description: `${e.lead} By ${e.artist}, a fictional artist.`, alternates: { canonical: `/afterlight/exhibitions/${slug}` }, openGraph: { title: `${e.title} | Afterlight (concept)`, siteName: "BotWeb concept projects", description: e.lead, images: [e.image] } };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const i = exhibitions.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const e = exhibitions[i];
  const next = exhibitions[(i + 1) % exhibitions.length];
  return (
    <article className="ex">
      <header className="ex-head">
        <ViewTransition name={`room-${e.slug}`} share="burn" default="none">
          <div className="ex-img"><Image src={e.image} alt={e.alt} fill priority sizes="(max-aspect-ratio: 4/5) 250vw, 100vw" /></div>
        </ViewTransition>
        <h1>{e.title}</h1>
      </header>
      <div className="ex-wall">
        <dl>
          <div><dt>Where</dt><dd>{e.room}</dd></div>
          <div><dt>Artist</dt><dd>{e.artist}</dd></div>
          <div><dt>Made of</dt><dd>{e.medium}</dd></div>
          <div><dt>Open</dt><dd>{clock(e.opens)} to {clock(e.closes)}</dd></div>
        </dl>
        <p className="ex-lead">{e.lead}</p>
      </div>
      <Approach src={e.detail} alt={e.detailAlt} />
      <div className="ex-text">
        {e.text.map((t) => <p key={t}>{t}</p>)}
        <p className="ex-note">{e.note}</p>
      </div>
      <Link href={`/afterlight/exhibitions/${next.slug}`} className="ex-next">
        <span>Through the next door</span>
        <strong>{next.title}</strong>
        <Image src={next.image} alt="" fill sizes="(max-aspect-ratio: 4/5) 250vw, 100vw" />
      </Link>
    </article>
  );
}
