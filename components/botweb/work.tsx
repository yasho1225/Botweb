"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { showcaseFonts } from "@/app/fonts";
import { getProject, type ProjectSlug } from "@/lib/projects";
import { EnterLink } from "./enter-link";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Example = { id: string; name: string; href: string; color: string; line: string; proves: string; study?: string };

const concept = (slug: ProjectSlug): Example => {
  const p = getProject(slug)!;
  return { id: slug, name: p.name, href: p.href, color: p.color, line: p.line, proves: p.proves, study: `/work/${slug}` };
};

/** The everyday one comes first: it is the site a small nonprofit can most easily picture owning. */
const examples: Example[] = [
  { id: "pantry", name: "Elm Street Pantry", href: "/examples/elm-street-pantry", color: "#082517", line: "A one-page site for a food pantry, in English and Spanish. It says when you’re open, plans a visit and shows what the shelves need.", proves: "For a real group, this could be the whole website." },
  concept("afterlight"), concept("wild-signal"), concept("form-field"), concept("outpace"),
];

export function Work() {
  const root = useRef<HTMLElement>(null);

  // Each window holds the whole page of its site. Scrolling past it scrolls the site inside.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".ex-window", root.current).forEach((w) => {
        const pages = w.querySelectorAll<HTMLElement>("img");
        gsap.to(pages, {
          y: (_, img: HTMLElement) => Math.min(0, w.clientHeight - img.offsetHeight), ease: "none",
          scrollTrigger: { trigger: w, start: "top 55%", end: "bottom 30%", scrub: true, invalidateOnRefresh: true },
        });
      });
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section id="work" ref={root} className={`work ${showcaseFonts}`} aria-labelledby="work-title">
      <div className="work-intro">
        <h2 id="work-title" className="big">Five sites, no two alike.</h2>
        <p className="lede">We made these to show what’s possible, for organizations we invented. We don’t publish client websites.</p>
      </div>
      {examples.map((x) => (
        <article key={x.id} className={`ex ex-${x.id}`} aria-labelledby={`ex-${x.id}`}>
          <div className="ex-say">
            <h3 id={`ex-${x.id}`}>{x.name}</h3>
            <p>{x.line}</p>
            <p className="ex-for">{x.proves}</p>
            <div>
              <EnterLink href={x.href} color={x.color} from=".ex" className="btn">Open {x.name}</EnterLink>
              {x.study && <Link href={x.study}>How we designed it</Link>}
            </div>
          </div>
          <div className="ex-window" style={{ background: x.color }}>
            <Image src={`/work/${x.id}.webp`} alt={`Pages from the ${x.name} website.`} width={1280} height={3200} sizes="(max-width: 800px) 1px, 64vw" className="wide-page" />
            <Image src={`/work/${x.id}-phone.webp`} alt={`Pages from the ${x.name} website on a phone.`} width={780} height={2880} sizes="(max-width: 800px) 92vw, 1px" className="tall-page" />
          </div>
        </article>
      ))}
    </section>
  );
}
