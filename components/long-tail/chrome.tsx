"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./long-tail.module.css";

const pages = [["/long-tail", "The club"], ["/long-tail/wind", "Wind"], ["/long-tail/build", "Build a kite"]] as const;

export function Top() {
  const path = usePathname();
  return <header className={s.top} data-over={path === "/long-tail/build" ? undefined : ""}><nav aria-label="Main">{pages.map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined}>{t}</Link>)}</nav></header>;
}
export function Foot() {
  return (
    <footer className={s.foot}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/long-tail/three-1200.webp" srcSet="/long-tail/three-1200.webp 1200w, /long-tail/three-2400.webp 2400w" sizes="100vw" width={2400} height={1440} alt="Three kites a long way up under low gray cloud" loading="lazy" />
      <p>Look up</p>
      <div>
        <p>No fees and no uniform. There’s a box of spare kites in Marta’s car.</p>
        <p><a href="mailto:hello@longtail.example">hello@longtail.example</a></p>
        <nav aria-label="Pages">{pages.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</nav>
      </div>
    </footer>
  );
}
