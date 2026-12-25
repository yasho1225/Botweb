import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { posters } from "@/components/ditto/data";
import { Peel } from "@/components/ditto/peel";

type Props = { params: Promise<{ poster: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => posters.map((p) => ({ poster: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { poster } = await params, p = posters.find((x) => x.slug === poster);
  return p ? { title: p.title, description: `${p.title}, a two-ink poster for a made-up ${p.what.toLowerCase()}. ${p.note}`, alternates: { canonical: `/ditto-ditto/${p.slug}` } } : {};
}

export default async function Page({ params }: Props) {
  const { poster } = await params, i = posters.findIndex((x) => x.slug === poster);
  if (i < 0) notFound();
  const p = posters[i], next = posters[(i + 1) % posters.length];
  return (
    <article className="one">
      <Peel key={p.slug} poster={p} />
      <div className="one-say"><h1>{p.title}</h1><p>{p.what}, for people we made up.</p><p>{p.note}</p><Link className="one-next" href={`/ditto-ditto/${next.slug}`}>Next: {next.title}</Link></div>
    </article>
  );
}
