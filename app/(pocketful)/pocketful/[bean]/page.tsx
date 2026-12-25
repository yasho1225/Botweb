import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { beans } from "@/components/pocketful/data";
import { PickButton } from "@/components/pocketful/pocket";

type Props = { params: Promise<{ bean: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => beans.map((b) => ({ bean: b.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { bean } = await params, b = beans.find((x) => x.slug === bean);
  return b ? { title: b.name, description: `${b.look} ${b.grow}`, alternates: { canonical: `/pocketful/${b.slug}` } } : {};
}

export default async function Page({ params }: Props) {
  const { bean } = await params, i = beans.findIndex((x) => x.slug === bean);
  if (i < 0) notFound();
  const b = beans[i], next = beans[(i + 1) % beans.length];
  return (
    <article className="bean" style={{ background: b.bg, color: b.ink }}>
      <h1>{b.name}</h1>
      <Image className="bean-pic" src={`/pocketful/${b.slug}.webp`} alt={`One ${b.name} bean. ${b.look}`} width={b.w} height={b.h} sizes="(max-width: 800px) 90vw, 60vw" preload />
      <div className="bean-say"><p>{b.look}</p><p>{b.grow}</p><p>{b.eat}</p><PickButton slug={b.slug} name={b.name} /></div>
      <dl><div><dt>Sow</dt><dd>{b.sow}</dd></div><div><dt>Pick</dt><dd>{b.pick}</dd></div><div><dt>Grows to</dt><dd>{b.tall}</dd></div></dl>
      <Link className="bean-next" href={`/pocketful/${next.slug}`}>Next: {next.name}</Link>
    </article>
  );
}
