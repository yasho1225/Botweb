import Link from "next/link";
import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { projects } from "@/lib/projects";

export function Footer() {
  return (
    <footer className="foot" data-tone="light-on-dark">
      <div className="foot-light"><p className="foot-say">Know a group whose website is an old flyer? Send them our way.</p></div>
      <nav aria-label="Concept projects"><h2>Concept projects</h2><ul>{projects.map((p) => <li key={p.slug}><a href={p.href}>{p.name}</a></li>)}<li><a href="/afterlight">Afterlight</a></li></ul></nav>
      <nav aria-label="BotWeb"><h2>BotWeb</h2><ul>
        <li><a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>Email</a></li>
        <li><a href="https://www.instagram.com/botweb.development/" rel="noopener">Instagram</a></li>
        <li><a href="https://www.linkedin.com/company/botweb/" rel="noopener">LinkedIn</a></li>
        <li><Link href="/privacy">Privacy</Link></li><li><Link href="/terms">Terms</Link></li><li><Link href="/credits">Credits</Link></li>
      </ul></nav>
    </footer>
  );
}
