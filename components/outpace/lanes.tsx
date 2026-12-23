import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { shoes } from "./data";

/** All three shoes side by side, so choosing takes one look. */
export function Lanes() {
  return (
    <section id="shoes" className="lanes" aria-labelledby="lanes-t">
      <h2 id="lanes-t">Pick your shoe.</h2>
      <div className="lanes-row">
        {shoes.map((s) => (
          <Link key={s.slug} href={`/outpace/shoes/${s.slug}`} className="lane" style={{ background: s.bg, color: s.ink }}>
            <h3 className="lane-name">{s.name}</h3>
            <span className="lane-shoe"><ViewTransition name={`shoe-${s.slug}`} share="sprint" default="none"><Image src={`/outpace/${s.img}-side.webp`} alt="" width={1400} height={803} sizes="(max-width: 900px) 112vw, 38vw" /></ViewTransition></span>
            <span className="lane-say"><b>{s.job}</b>{s.line}<span className="lane-go">See {s.name}</span></span>
          </Link>
        ))}
      </div>
    </section>
  );
}
