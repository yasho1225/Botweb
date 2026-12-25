import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Geologica } from "next/font/google";
import Link from "next/link";
import { ConceptBar } from "@/components/shared/concept-bar";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./dimmer.css";

const geologica = Geologica({ subsets: ["latin"], variable: "--geo", display: "swap" });
const description = "A made-up group that turns down a town’s lights to bring its stars back. The stars are real. A concept website by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Dimmer, turn the town down (concept)", template: "%s | Dimmer (concept)" },
  description,
  openGraph: { title: "Dimmer (concept)", description, siteName: "BotWeb concept projects" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#050a1a" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geologica.variable} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <ConceptBar name="Dimmer" />
        <header className="d-top">
          <Link href="/dimmer" className="d-mark">Dimmer</Link>
          <nav aria-label="Main"><Link href="/dimmer/tonight">Tonight’s sky</Link><Link href="/dimmer#lamp">Fix a lamp</Link><Link href="/dimmer#walks">Dark walks</Link></nav>
        </header>
        <main id="main" tabIndex={-1}>{children}</main>
        <Analytics />
      </body>
    </html>
  );
}
