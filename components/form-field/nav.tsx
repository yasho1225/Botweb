"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Nav() {
  const path = usePathname();
  const cur = (p: string) => (path === p ? "page" : undefined);
  return (
    <header className="ff-nav">
      <div data-press="">
        <Link href="/form-field" className="ff-logo" aria-current={cur("/form-field")} aria-label="Form / Field home">Form / Field</Link>
        <a className="ff-by" target="_top" href="/work/form-field">Concept by BotWeb</a>
      </div>
      <nav aria-label="Main" data-press=""><Link href="/form-field/studio" aria-current={cur("/form-field/studio")}>Studio</Link></nav>
    </header>
  );
}
