import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { watchBy, watches } from "@/components/small-hours/data";
import { Face } from "@/components/small-hours/face";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => watches.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = watchBy((await params).slug);
  return w ? { title: w.name, description: `${w.line} ${w.sounds}. A fictional watch from a concept brand.`, alternates: { canonical: `/small-hours/watches/${w.slug}` }, openGraph: { title: `${w.name} | Small Hours (concept)`, siteName: "BotWeb concept projects", description: w.line, images: [`/small-hours/side-${w.file}.webp`] } } : {};
}

export default async function Page({ params }: Props) {
  const w = watchBy((await params).slug);
  if (!w) notFound();
  const next = watches[(watches.indexOf(w) + 1) % watches.length];
  return (
    <article className="one" data-w={w.file}>
      <header className="one-top">
        <div className="one-side"><Image unoptimized src={`/small-hours/side-${w.file}.webp`} alt={`${w.name} from the side, with the slide on its edge in front.`} fill priority /></div>
        <h1>{w.name}</h1>
        <p>{w.line}</p>
      </header>
      <section className="one-voice" aria-label="Its voice">
        <div className="one-face"><Image unoptimized src={`/small-hours/face-${w.file}.webp`} alt={w.alt} fill /></div>
        <div className="one-text"><Face w={w} /><p>{w.about}</p>
          <dl>
            <div><dt>Face</dt><dd>{w.enamel}</dd></div>
            <div><dt>Cut</dt><dd>{w.cut}</dd></div>
            <div><dt>Case</dt><dd>Steel, 40 mm across, 9.4 mm thick</dd></div>
            <div><dt>Strap</dt><dd>{w.strap}</dd></div>
            <div><dt>Wound</dt><dd>By the crown, every second evening</dd></div>
            <div><dt>Price</dt><dd>{w.price}</dd></div>
          </dl>
        </div>
      </section>
      <Link className="one-next" href={`/small-hours/watches/${next.slug}`} data-w={next.file}><span>Then comes</span><strong>{next.name}</strong></Link>
    </article>
  );
}
