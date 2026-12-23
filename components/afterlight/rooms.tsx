"use client";

import Link from "next/link";
import { ViewTransition, useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { createBurn } from "./burn";
import { clock, exhibitions } from "./data";

export function Rooms() {
  const [active, setActive] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const burn = useRef<ReturnType<typeof createBurn>>(null);
  const list = useRef<HTMLOListElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    // The shader and its five pictures wait until the rooms are close.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      burn.current = createBurn(canvas.current!, exhibitions.map((x) => x.image));
    }, { rootMargin: "150% 0px" });
    io.observe(canvas.current!);
    return () => { io.disconnect(); burn.current?.destroy(); burn.current = null; };
  }, []);
  useEffect(() => { burn.current?.show(active, reduced); }, [active, reduced]);

  // Whichever title crosses the middle of the window is the room you are looking into.
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: "-46% 0px -46% 0px" });
    list.current?.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  const e = exhibitions[active];
  return (
    <section id="rooms" className="rooms" aria-labelledby="rooms-title">
      <h2 id="rooms-title" className="sr-only">Rooms open tonight</h2>
      <div className="rooms-wall">
        <ViewTransition name={`room-${e.slug}`} share="burn" default="none">
          <canvas ref={canvas} role="img" aria-label={e.alt} />
        </ViewTransition>
        <p className="rooms-label" aria-hidden>
          <span>{e.room}</span><span>{e.artist}</span><span>{e.medium}</span><span>{clock(e.opens)} to {clock(e.closes)}</span>
        </p>
      </div>
      <ol ref={list}>
        {exhibitions.map((x, i) => (
          <li key={x.slug} data-i={i} data-on={i === active || undefined}>
            <Link href={`/afterlight/exhibitions/${x.slug}`} onPointerEnter={(ev) => { if (ev.pointerType === "mouse") setActive(i); }} onFocus={() => setActive(i)}>
              {x.title}
              <span className="sr-only">, {x.artist}. {x.room}, open {clock(x.opens)} to {clock(x.closes)}</span>
            </Link>
            <p className="rooms-inline" aria-hidden>{x.room}. {x.artist}, {x.medium.toLowerCase()}. {clock(x.opens)} to {clock(x.closes)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
