import Link from "next/link";
import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { projects } from "@/lib/projects";

export function Footer() {
  return (
    <footer className="foot" data-tone="dark">
      <nav aria-label="Concept sites"><h2>Concept sites</h2><ul>{projects.map((p) => <li key={p.slug}><a href={p.href}>{p.name}</a></li>)}<li><a href="/afterlight">Afterlight, an earlier one</a></li></ul></nav>
      <nav aria-label="Find us"><h2>Find us</h2><ul>
        <li><a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>Email</a></li>
        <li><a href="https://www.instagram.com/botweb.development/" rel="noopener">Instagram</a></li>
        <li><a href="https://www.linkedin.com/company/botweb/" rel="noopener">LinkedIn</a></li>
      </ul></nav>
      <nav aria-label="Small print"><h2>Small print</h2><ul>
        <li><Link href="/privacy">Privacy</Link></li><li><Link href="/terms">Terms</Link></li><li><Link href="/credits">Credits</Link></li>
      </ul></nav>
    </footer>
  );
}
