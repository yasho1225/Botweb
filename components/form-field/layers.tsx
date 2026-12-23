"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { buildings } from "./data";

/** The ground, cut open. Each layer is a real close-up, and opening one lets the house rise out of it. */
export function Layers() {
  const [open, setOpen] = useState(-1);
  const [near, setNear] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  // The houses are clipped away, so a lazy picture would not load until it was asked for. Fetch them once the layers are in sight.
  // All four start as bare ground. The first house comes up when the layers fill the window.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setNear(true);
      if (e.intersectionRatio < 0.44) return;
      seen.disconnect();
      setOpen((o) => (o < 0 ? 0 : o));
    }, { threshold: [0, 0.45] });
    seen.observe(list.current!);
    return () => seen.disconnect();
  }, []);
  return (
    <ul ref={list} className="layers">
      {buildings.map((b, i) => (
        <li key={b.slug} className="layer" data-open={open === i || undefined}>
          <div className="layer-pics">
            <Image src={b.ground.src} alt="" fill sizes="(max-width: 700px) 250vw, 100vw" />
            <ViewTransition name={`house-${b.slug}`} share="settle" default="none">
              <div className="layer-house"><Image src={b.house.src} alt={open === i ? b.house.alt : ""} fill sizes="(max-width: 700px) 250vw, 100vw" loading={near ? "eager" : "lazy"} /></div>
            </ViewTransition>
          </div>
          <h3><button type="button" aria-expanded={open === i} aria-controls={`layer-${b.slug}`} onClick={() => setOpen(i)}>{b.name}</button></h3>
          <div id={`layer-${b.slug}`} className="layer-text" inert={open !== i}>
            <p>{b.short}</p>
            <Link href={`/form-field/projects/${b.slug}`}>See {b.name.toLowerCase()} up close</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
