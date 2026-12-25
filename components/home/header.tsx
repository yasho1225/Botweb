"use client";

import Link from "next/link";

const links = [["Work", "/#work"], ["What you get", "/#included"], ["How it works", "/#process"], ["Questions", "/#questions"]] as const;

export function Header() {
  return (
    <header className="bar">
      <Link className="mark" href="/">BotWeb</Link>
      <nav aria-label="Main">
        {links.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}
      </nav>
      <Link className="btn" href="/#start">Start your website</Link>
    </header>
  );
}
