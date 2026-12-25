import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Modak, Rethink_Sans } from "next/font/google";
import { Nav } from "@/components/pocketful/pocket";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./pocketful.css";

const modak = Modak({ subsets: ["latin"], weight: "400", variable: "--font-modak", display: "swap" });
const rethink = Rethink_Sans({ subsets: ["latin"], variable: "--font-rethink", display: "swap" });
const description = "Borrow a pocket of heirloom beans in spring, bring some back in autumn. A made-up seed library, and a concept website by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl), title: { default: "Pocketful, a seed library (concept)", template: "%s | Pocketful (concept)" }, description,
  openGraph: { title: "Pocketful (concept)", description, siteName: "BotWeb concept projects", images: ["/work/pocketful.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#dfb8d6" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${modak.variable} ${rethink.variable}`}><body>
      <a className="skip" href="#main">Skip to content</a>
      <SmoothScroll />
      <Nav />
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="foot"><p>Pocketful isn’t a real library. It’s a concept website by <a href="/#work">BotWeb</a>, who build free sites for groups that are.</p></footer>
      <ReturnTab /><Analytics />
    </body></html>
  );
}
