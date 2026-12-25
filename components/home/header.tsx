"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useScrollingDown } from "@/components/shared/use-media";

const links = [["Work", "/#work"], ["Who it’s for", "/#for"], ["How it goes", "/#how"], ["Questions", "/#questions"]] as const;

/** Takes the color of whatever it is over, and steps aside while someone is reading down the page. */
export function Header() {
  const path = usePathname();
  const away = useScrollingDown();
  const [tone, setTone] = useState("light");
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      let t = "dark";
      for (const el of document.querySelectorAll<HTMLElement>("[data-tone]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= 40 && r.bottom > 40) t = el.dataset.tone!;
      }
      setTone(t);
    };
    const ask = () => { raf ||= requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, [path]);
  return (
    <header className="bar" data-on={tone} data-away={away || undefined}>
      <Link className="mark" href="/">BotWeb</Link>
      <nav aria-label="Main">{links.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}</nav>
      <Link className="go" href="/#start">Start a site</Link>
    </header>
  );
}
