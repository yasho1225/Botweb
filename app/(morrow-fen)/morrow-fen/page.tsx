import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Panes } from "@/components/morrow-fen/bag";
import { picture, pieces } from "@/components/morrow-fen/data";
import { Sun } from "@/components/morrow-fen/sun";

export const metadata: Metadata = { alternates: { canonical: "/morrow-fen" } };

export default function Page() {
  return (
    <>
      <Sun />
      <section className="pieces" id="pieces" aria-labelledby="pieces-title">
        <h2 id="pieces-title">Six pieces</h2>
        <ul>{pieces.map((p) => <li key={p.slug} className={`p-${p.slug}`}><Link href={`/morrow-fen/${p.slug}`}><Image src={picture(p.slug, p.tint)} alt={`${p.name} in ${p.tint} glass`} width={960} height={1120} sizes="(max-width: 800px) 90vw, 50vw" /><span className="p-name">{p.name}</span><span className="p-line">{p.line} ${p.price}</span></Link></li>)}</ul>
      </section>
      <section className="color" id="color" aria-labelledby="color-title"><h2 id="color-title">Four colors, or ten if you slide them.</h2><Panes /></section>
    </>
  );
}
