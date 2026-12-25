import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Special_Gothic, Special_Gothic_Expanded_One } from "next/font/google";
import Link from "next/link";
import { ConceptBar } from "@/components/shared/concept-bar";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./second-fuse.css";

const text = Special_Gothic({ subsets: ["latin"], variable: "--text", display: "swap", adjustFontFallback: false });
const wide = Special_Gothic_Expanded_One({ subsets: ["latin"], weight: "400", variable: "--wide", display: "swap", adjustFontFallback: false });
const description = "A made-up repair workshop where you take a toaster apart, find the broken piece and put it back. A concept website by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Second Fuse, fix it with us (concept)", template: "%s | Second Fuse (concept)" },
  description,
  openGraph: { title: "Second Fuse (concept)", description, siteName: "BotWeb concept projects" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0c6b54" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${wide.variable}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <ConceptBar name="Second Fuse" />
        <header className="f-head"><Link href="/second-fuse">Second Fuse</Link><nav aria-label="Main"><Link href="/second-fuse/fix">Fix a toaster</Link><Link href="/second-fuse#nights">Bench nights</Link></nav></header>
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="f-foot"><p>Second Fuse is made up by <a href="/#work" target="_top">BotWeb</a>, a student group that builds websites for nonprofits and clubs. The repair advice is general. If a cord is burnt or you aren’t sure, stop and ask someone who fixes these for a living.</p></footer>
        <Analytics />
      </body>
    </html>
  );
}
