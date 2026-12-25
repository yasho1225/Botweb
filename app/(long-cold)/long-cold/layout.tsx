import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Newsreader, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { Bar } from "@/components/long-cold/bar";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./long-cold.css";

const sofia = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-sofia", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap" });
const description = "Scroll down through 800,000 years of Antarctic ice and read the air trapped inside. Real data, a made-up archive, a concept website by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl), title: { default: "The Long Cold, an ice core archive (concept)", template: "%s | The Long Cold (concept)" }, description,
  openGraph: { title: "The Long Cold (concept)", description, siteName: "BotWeb concept projects", images: ["/work/long-cold.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#e8f3f7" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sofia.variable} ${newsreader.variable}`}><body>
      <a className="skip" href="#main">Skip to content</a>
      <SmoothScroll lerp={0.09} />
      <Bar />
      <main id="main" tabIndex={-1}>{children}</main>
      <ReturnTab /><Analytics />
    </body></html>
  );
}
