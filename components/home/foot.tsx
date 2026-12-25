import Link from "next/link";
import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import s from "./foot.module.css";

export function Foot() {
  return (
    <footer className={s.foot} data-tone="light">
      <p>BotWeb</p>
      <ul>
        <li><a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>{PRIMARY_CONTACT_EMAIL}</a></li>
        <li><a href="https://www.instagram.com/botweb.development/" rel="noopener">Instagram</a></li>
        <li><a href="https://www.linkedin.com/company/botweb/" rel="noopener">LinkedIn</a></li>
      </ul>
      <ul>
        <li><Link href="/privacy">Privacy</Link></li>
        <li><Link href="/terms">Terms</Link></li>
        <li><Link href="/credits">Credits</Link></li>
      </ul>
    </footer>
  );
}
