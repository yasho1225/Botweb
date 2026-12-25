import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { shoes } from "./data";

/** All three shoes in one screen, each shown by the run it is for. */
export function Lanes() {
  return (
    <section id="shoes" className="lanes" aria-labelledby="lanes-t">
      <h2 id="lanes-t" className="sr">The shoes</h2>
      {shoes.map((s) => (
        <Link key={s.slug} href={`/outpace/shoes/${s.slug}`} className="lane">
          <ViewTransition name={`shoe-${s.slug}`} share="sprint" default="none"><Image src={`/outpace/${s.photo}.webp`} alt="" width={s.w} height={s.h} style={{ objectPosition: s.pos }} sizes="100vw" /></ViewTransition>
          <div className="lane-say"><p>{s.job}</p><h3>{s.name}</h3><p>{s.line}</p></div>
        </Link>
      ))}
    </section>
  );
}
