"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Bar() {
  const how = usePathname().endsWith("how-we-know");
  return <header><nav className="bar" aria-label="Main"><Link href="/long-cold">The Long Cold</Link><Link href="/long-cold#record">The record</Link><Link href="/long-cold/how-we-know" aria-current={how ? "page" : undefined}>How we know</Link></nav></header>;
}
