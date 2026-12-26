import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { After } from "@/components/samegray/after";
import { findings } from "@/components/samegray/data";
import { Edge } from "@/components/samegray/edge";
import { Hole } from "@/components/samegray/hole";
import { Lamps } from "@/components/samegray/lamps";
import { Ring } from "@/components/samegray/ring";
import { BallsByHand } from "@/components/samegray/twelve";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => findings.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const f = findings.find((x) => x.slug === slug);
  return f ? { title: f.title, description: f.lead, alternates: { canonical: `/samegray/findings/${slug}` } } : {};
}

const demos: Record<string, React.ReactNode> = {
  "two-lights": <Lamps />,
  "twelve-balls": <BallsByHand />,
  "the-quiet-ring": <div className="demo ring-demo"><Ring /></div>,
  "the-hole": <div className="demo hole-demo"><p className="tell">Cover your left eye. Keep your right eye on the cross, about 40 cm from the screen, or a hand’s length from a phone.</p><Hole /></div>,
  "the-colorless-room": <After />,
  "the-edge": <div className="demo edge-demo"><Edge /></div>,
};

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const i = findings.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const f = findings[i], next = findings[(i + 1) % findings.length];
  return (
    <article className="finding" style={{ "--g": f.ground } as React.CSSProperties}>
      <header className="finding-top">
        <ViewTransition name={`f-${f.slug}`} share="settle" default="none"><h1>{f.title}</h1></ViewTransition>
        <p>{f.asks}</p>
      </header>
      {demos[f.slug]}
      <div className="finding-say">
        <p className="lead">{f.lead}</p>
        <div className="why"><h2>What happens</h2>{f.happens.map((p) => <p key={p}>{p}</p>)}</div>
        <div className="use"><h2>{f.matters.title}</h2><p>{f.matters.text}</p></div>
        <div className="use"><h2>Without a screen</h2><p>{f.offline}</p></div>
        <div className="papers"><h2>Where this comes from</h2><ul>{f.papers.map((p) => <li key={p.href}><a href={p.href} rel="noreferrer">{p.cite}</a></li>)}</ul></div>
      </div>
      <Link href={`/samegray/findings/${next.slug}`} className="next" style={{ background: next.ground }}><span>Next: {next.asks}</span><b>{next.title}</b></Link>
    </article>
  );
}
