import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourtPlan } from "@/components/one-eye-shut/court-plan";
import { Opening, WorkOpening } from "@/components/one-eye-shut/windows";
import { getWork, works } from "@/components/one-eye-shut/work";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => works.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = getWork((await params).slug);
  return w ? { title: w.name, description: `${w.line} A picture by One Eye Shut, a fictional studio made by BotWeb.`, alternates: { canonical: `/one-eye-shut/work/${w.slug}` }, openGraph: { title: `${w.name} | One Eye Shut (concept)`, siteName: "BotWeb concept projects", description: w.line, images: [`/one-eye-shut/spot-${w.court}.webp`] } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const w = getWork(slug);
  if (!w) notFound();
  const next = works[(works.indexOf(w) + 1) % works.length];
  return (
    <article className={`work on-${w.court}`}>
      <WorkOpening court={w.court} alt={w.alt}><h1>{w.name}</h1><p>{w.line}</p></WorkOpening>
      <div className="panel told">
        <p className="big">{w.lead}</p>
        <div className="cols">{w.text.map((t) => <p key={t}>{t}</p>)}</div>
      </div>
      <Opening view={{ court: w.court, off: w.side }} label="The same picture from the side" className="aside"><p>{w.sideNote}</p></Opening>
      <div className="panel measured">
        <CourtPlan court={w.court} parts={w.parts} />
        <div>
          <h2>What you’re really looking at</h2>
          <table><caption>Distance from the spot</caption><tbody>{w.parts.map(([t, d]) => <tr key={t}><th scope="row">{t}</th><td>{d}</td></tr>)}</tbody></table>
        </div>
      </div>
      <Link href={`/one-eye-shut/work/${next.slug}`} className={`next on-${next.court}`}>
        <Image src={`/one-eye-shut/spot-${next.court}.webp`} alt="" width={1200} height={750} sizes="(max-width: 800px) 100vw, 60vw" />
        <span>Walk on to<strong>{next.name}</strong></span>
      </Link>
    </article>
  );
}
