import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Antic_Didone, Figtree } from "next/font/google";
import { Nav } from "@/components/morrow-fen/bag";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./morrow-fen.css";

const didone = Antic_Didone({ subsets: ["latin"], weight: "400", variable: "--font-didone", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const description = "Six pieces of colored glass, each shown by the light that comes through it. A made-up glass maker, and a concept website by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl), title: { default: "Morrow & Fen, colored glass (concept)", template: "%s | Morrow & Fen (concept)" }, description,
  openGraph: { title: "Morrow & Fen (concept)", description, siteName: "BotWeb concept projects", images: ["/work/morrow-fen.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fdebdc" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${didone.variable} ${figtree.variable}`}><body>
      <a className="skip" href="#main">Skip to content</a>
      <SmoothScroll lerp={0.09} />
      <Nav />
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="foot"><p>Morrow &amp; Fen isn’t a real company and nothing here is for sale. It’s a concept website by <a href="/#work">BotWeb</a>, and the glass was modeled and lit on a computer.</p></footer>
      <ReturnTab /><Analytics />
    </body></html>
  );
}
