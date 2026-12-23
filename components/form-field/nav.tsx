"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buildings } from "./data";

export function Nav() {
  const path = usePathname();
  const cur = (p: string) => (path === p ? "page" : undefined);
  return (
    <header className="ff-nav" data-sky={path === "/form-field" || undefined}>
      <Link href="/form-field" className="ff-logo" aria-current={cur("/form-field")} aria-label="Form / Field home">
        <span>Form</span><i aria-hidden>/</i><span>Field</span>
      </Link>
      <a className="ff-by" target="_top" href="/work/form-field">Concept by BotWeb</a>
      <nav aria-label="Main">
        <ul>
          {buildings.map((b) => <li key={b.slug} className="ff-wide"><Link href={`/form-field/projects/${b.slug}`} aria-current={cur(`/form-field/projects/${b.slug}`)}>{b.name}</Link></li>)}
          <li className="ff-small"><Link href="/form-field#projects">Grounds</Link></li>
          <li><Link href="/form-field/studio" aria-current={cur("/form-field/studio")}>Studio</Link></li>
        </ul>
      </nav>
    </header>
  );
}
