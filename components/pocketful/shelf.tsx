"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { beans } from "./data";

/** Eight names, one enormous bean. Whichever name you're nearest takes over the room. */
export function Shelf() {
  const [at, setAt] = useState(0), root = useRef<HTMLElement>(null);
  useEffect(() => {
    const rows = [...root.current!.querySelectorAll("li")];
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setAt(rows.indexOf(e.target as HTMLLIElement)); }, { rootMargin: "-49% 0px -49% 0px" });
    rows.forEach((r) => io.observe(r)); return () => io.disconnect();
  }, []);
  const b = beans[at];
  return (
    <section ref={root} className="shelf" id="beans" style={{ background: b.bg, color: b.ink }} aria-labelledby="beans-title">
      <h2 id="beans-title">Eight to choose from</h2>
      <div className="shelf-stage" aria-hidden>{beans.map((x, i) => <Image key={x.slug} src={`/pocketful/${x.slug}.webp`} alt="" width={x.w} height={x.h} sizes="60vw" loading={i < 2 ? "eager" : "lazy"} data-on={i === at} data-past={i < at} />)}</div>
      <ul>{beans.map((x, i) => <li key={x.slug} data-on={i === at}><Link href={`/pocketful/${x.slug}`} onFocus={() => setAt(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setAt(i); }}><span className="shelf-name">{x.name}</span><span className="shelf-look">{x.look}</span></Link></li>)}</ul>
    </section>
  );
}
