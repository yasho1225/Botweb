"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useScrollingDown } from "@/components/shared/use-media";

const links = [["Work", "/#work"], ["Who it’s for", "/#for"], ["How it goes", "/#how"], ["Questions", "/#questions"]] as const;

/** Takes the color of whatever it is over. While someone reads down the page everything but the way to start steps aside. */
export function Header() {
  const path = usePathname();
  const away = useScrollingDown();
  const [at, setAt] = useState({ tone: "light", top: true, quiet: false });
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      let tone = "dark", quiet = false, bare = false;
      for (const el of document.querySelectorAll<HTMLElement>("[data-tone]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= 40 && r.bottom > 40) { tone = el.dataset.tone!; quiet = "quiet" in el.dataset; bare = "bare" in el.dataset; }
      }
      const top = bare ? window.scrollY < window.innerHeight * 0.5 : window.scrollY < 40;
      setAt((o) => (o.tone === tone && o.top === top && o.quiet === quiet ? o : { tone, top, quiet }));
    };
    const ask = () => { raf ||= requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, [path]);
  const shut = () => menu.current?.close();
  return (
    <header className="bar" data-on={at.tone} data-top={at.top || undefined} data-away={away || undefined} data-quiet={(at.quiet && away) || undefined}>
      <Link className="mark" href="/">BotWeb</Link>
      <nav aria-label="Main">{links.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}</nav>
      <button type="button" className="more" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>Menu</button>
      <Link className="go" href="/#start">Start a site</Link>
      <dialog ref={menu} className="menu" aria-label="Menu" data-lenis-prevent>
        <button type="button" onClick={shut}>Close</button>
        <ul>{[...links, ["Start a site", "/#start"] as const].map(([t, h]) => <li key={h}><Link href={h} onClick={shut}>{t}</Link></li>)}</ul>
      </dialog>
    </header>
  );
}
