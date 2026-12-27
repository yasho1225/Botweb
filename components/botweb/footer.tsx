import Link from "next/link";
import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { Wordmark } from "./wordmark";
import { demos, earlier } from "@/lib/demos";

export function Footer() {
  return (
    <footer className="foot" data-tone="dark" data-ground>
      <div className="foot-cols">
        <p>Student volunteers building websites for nonprofits, school clubs and community groups. Know a group with a story worth telling? Send them our way.</p>
        <nav aria-label="Concept projects">
          <h2>Concept projects</h2>
          <ul>{demos.map((p) => <li key={p.slug}><Link href={`/work/${p.slug}`}>{p.name}</Link></li>)}</ul>
          <ul>{earlier.map((p) => <li key={p.name}><a href={p.href}>{p.name}</a></li>)}</ul>
        </nav>
        <nav aria-label="BotWeb">
          <h2>BotWeb</h2>
          <ul>
            <li><a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>Email us</a></li>
            <li><a href="https://www.instagram.com/botweb.development/" target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href="https://www.linkedin.com/company/botweb/" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
            <li><Link href="/credits">Credits and licenses</Link></li>
          </ul>
        </nav>
      </div>
      <div className="foot-mark" aria-hidden><Wordmark /></div>
    </footer>
  );
}
