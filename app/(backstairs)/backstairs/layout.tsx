import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import { Player } from "@/components/backstairs/player";
import { ConceptBar } from "@/components/shared/concept-bar";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./backstairs.css";

const text = Schibsted_Grotesk({ subsets: ["latin"], variable: "--text", display: "swap" });
const description = "A made-up community radio station that plays itself, with a staircase that dances. A concept website by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Backstairs Radio (concept)", template: "%s | Backstairs Radio (concept)" },
  description,
  openGraph: { title: "Backstairs Radio (concept)", description, siteName: "BotWeb concept projects" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#d0112b" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={text.variable} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <ConceptBar name="Backstairs Radio" />
        <header className="b-head"><Link href="/backstairs">Backstairs Radio</Link><nav aria-label="Main"><Link href="/backstairs#today">Today</Link><Link href="/backstairs/make">Make a show</Link></nav></header>
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="b-foot"><p>Backstairs Radio, its hosts and Harbor Street are made up by <a href="/#work" target="_top">BotWeb</a>, a student group that builds websites for nonprofits and clubs. There are no recordings: your browser plays every note as you listen.</p></footer>
        <Player />
        <Analytics />
      </body>
    </html>
  );
}
