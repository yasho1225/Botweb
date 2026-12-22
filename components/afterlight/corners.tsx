"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Navigation lives in the four corners of the window, like labels on a gallery wall. */
export function Corners() {
  const path = usePathname();
  const here = (p: string) => (path === p ? "page" : undefined);
  return (
    <header className="corners">
      <Link href="/afterlight" className="c-tl" aria-current={here("/afterlight")}>Afterlight</Link>
      <nav aria-label="Main">
        <Link href="/afterlight#rooms" className="c-tr">Rooms</Link>
        <Link href="/afterlight/visit" className="c-br" aria-current={here("/afterlight/visit")}>Plan a night</Link>
      </nav>
      {/* A plain link: BotWeb is a separate document with its own styles. */}
      <a target="_top" href="/work/afterlight" className="c-bl">Concept by BotWeb</a>
    </header>
  );
}
