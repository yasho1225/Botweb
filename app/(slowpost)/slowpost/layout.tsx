import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Familjen_Grotesk, Nothing_You_Could_Do } from "next/font/google";
import Link from "next/link";
import { ConceptBar } from "@/components/shared/concept-bar";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./slowpost.css";

const sans = Familjen_Grotesk({ subsets: ["latin"], variable: "--sans", display: "swap" });
const hand = Nothing_You_Could_Do({ subsets: ["latin"], weight: "400", variable: "--hand", display: "swap" });
const description = "Write one page to an older neighbor who would like a letter. A made-up group on a made-up street. A concept website by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Slowpost, letters for people who’d like one (concept)", template: "%s | Slowpost (concept)" },
  description,
  openGraph: { title: "Slowpost (concept)", description, siteName: "BotWeb concept projects" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffd23f" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${hand.variable}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <ConceptBar name="Slowpost" />
        <header className="s-head">
          <Link href="/slowpost">Slowpost</Link>
          <nav aria-label="Main"><Link href="/slowpost#people">Who to write to</Link><Link href="/slowpost#friday">What happens next</Link><Link href="/slowpost/write" className="s-btn">Write a letter</Link></nav>
        </header>
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="s-foot"><p>Slowpost, Little Wick and everyone on Maple Row are made up by <a href="/#work" target="_top">BotWeb</a>, a student group that builds websites for nonprofits and clubs. Nothing you write here is sent or saved.</p></footer>
        <Analytics />
      </body>
    </html>
  );
}
