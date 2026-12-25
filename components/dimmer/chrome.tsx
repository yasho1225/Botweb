"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [["/dimmer", "Dimmer"], ["/dimmer/your-light", "Your light"], ["/dimmer/nights", "Dark nights"]] as const;

export function Chrome({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <>
      <header className="top"><nav aria-label="Main">{pages.map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined}>{t}</Link>)}</nav></header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="end">
        <p className="big">Good night.</p>
        <p>We meet on the first Tuesday of the month in the library’s back room, with the lights low. Come and sit down.</p>
        <p><a href="mailto:hello@dimmer.example">hello@dimmer.example</a></p>
        <nav aria-label="Pages">{pages.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</nav>
      </footer>
    </>
  );
}
