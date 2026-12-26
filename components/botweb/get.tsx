"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const StickerPeel = dynamic(() => import("@/components/react-bits/sticker-peel"), { ssr: false });

const services = [
  { name: "Design", text: "A look that could only belong to your group." },
  { name: "Building", text: "Pages that are simple to read and use, on a phone or a laptop, for every kind of reader." },
  { name: "Hosting and a domain", text: "We cover the costs to get your site launched. Before we start, we tell you how long that lasts and what running it could cost afterward." },
  { name: "Lessons", text: "We show your team how to make routine updates." },
  { name: "The keys", text: "The site is yours. At launch we hand over the files, accounts and documents." },
  { name: "Help afterward", text: "We stay on after launch, for as long as we agreed at the start." },
];

export function Get() {
  const spot = useRef<HTMLDivElement>(null), area = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ size: number; x: number; y: number } | null>(null);
  const [off, setOff] = useState(false);
  useEffect(() => {
    // The sticker may be dragged anywhere in its area, and starts in the middle of the square it covers.
    const ro = new ResizeObserver(() => {
      const s = spot.current!.getBoundingClientRect(), a = area.current!.getBoundingClientRect();
      setPlace({ size: Math.round(s.width * 0.96), x: s.left + s.width / 2 - a.left - a.width / 2, y: s.top + s.height / 2 - a.top - a.height / 2 });
    });
    ro.observe(spot.current!);
    return () => ro.disconnect();
  }, []);
  return (
    <section id="get" className="get sheet" data-c="white" aria-labelledby="get-title">
      <h2 id="get-title">What you get</h2>
      <dl>{services.map((s) => <div key={s.name}><dt>{s.name}</dt><dd>{s.text}</dd></div>)}</dl>
      <div className="price">
        <div className="price-spot" ref={spot}>
          <p><b>No, really.</b> We’re student volunteers and we don’t charge for our work. We only ask that you keep talking to us, so we can build something that fits.</p>
        </div>
        <button type="button" className="price-hint" aria-pressed={off} onClick={() => setOff(!off)}>{off ? "Put the sticker back" : "Drag the sticker off, or peel it from here"}</button>
        <div className="sticker-area" ref={area} aria-hidden data-off={off || undefined}>
          {place && <StickerPeel key={`${place.size}-${off}`} imageSrc="/botweb/sticker.webp" width={place.size} initialPosition={{ x: place.x, y: place.y }} rotate={-9} peelDirection={-38} peelBackHoverPct={20} peelBackActivePct={46} curlRadius={24} finish="matte" backColor="#f1ede2" shadowIntensity={0.7} intro={false} followPointer={false} />}
        </div>
      </div>
    </section>
  );
}
