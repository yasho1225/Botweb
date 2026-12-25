import Link from "next/link";
import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { projects } from "@/lib/projects";

export function Footer() {
  return (
    <footer className="foot" data-tone="light-on-dark">
      <div className="foot-light"><p className="foot-say">Know a group whose website is an old flyer? <a href="mailto:?subject=Free%20websites%20for%20groups%20like%20yours&body=BotWeb%20is%20a%20student%20group%20that%20builds%20free%20websites%20for%20nonprofits%2C%20clubs%20and%20community%20groups%3A%20https%3A%2F%2Fwww.botweb.dev">Send them our way.</a></p></div>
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
