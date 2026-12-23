import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Around } from "@/components/form-field/around";
import { buildings, moved } from "@/components/form-field/data";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => [...buildings.map((b) => b.slug), ...Object.keys(moved)].map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = buildings.find((x) => x.slug === slug);
  return b ? { title: b.name, description: `${b.lead} A drawing by Form / Field, a fictional studio made by BotWeb.`, alternates: { canonical: `/form-field/projects/${slug}` }, openGraph: { title: b.name, description: b.lead, images: ["/form-field/sheet.webp"] } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (Object.hasOwn(moved, slug)) permanentRedirect(`/form-field/projects/${moved[slug]}`);
  const i = buildings.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const b = buildings[i], next = buildings[(i + 1) % buildings.length];
  return (
    <article>
      <div className="stage turns">
        <h1><span data-press="lines">{b.name}</span></h1>
        <div className="says"><p className="lead" data-press="">{b.lead}</p></div>
        <Around key={b.slug} form={b.form} name={b.name} />
      </div>
      <div className="below" data-cover>
        <dl className="notes">{b.notes.map((n) => <div key={n.title}><dt>{n.title}</dt><dd>{n.text}</dd></div>)}</dl>
        <Link href={`/form-field/projects/${next.slug}`} className="next"><span>Next</span><strong>{next.name}</strong></Link>
      </div>
    </article>
  );
}
