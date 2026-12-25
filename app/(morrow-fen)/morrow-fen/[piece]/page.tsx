import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PieceView } from "@/components/morrow-fen/bag";
import { pieces } from "@/components/morrow-fen/data";

type Props = { params: Promise<{ piece: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => pieces.map((p) => ({ piece: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { piece } = await params, p = pieces.find((x) => x.slug === piece);
  return p ? { title: p.name, description: `${p.line} ${p.size}.`, alternates: { canonical: `/morrow-fen/${p.slug}` } } : {};
}

export default async function Page({ params }: Props) {
  const { piece } = await params, i = pieces.findIndex((x) => x.slug === piece);
  if (i < 0) notFound();
  const next = pieces[(i + 1) % pieces.length];
  return <><PieceView key={piece} slug={piece} /><p className="piece-next"><Link href={`/morrow-fen/${next.slug}`}>Next, the {next.name.toLowerCase()}</Link></p></>;
}
