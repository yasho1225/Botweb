import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import { Corners } from "@/components/afterlight/corners";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./afterlight.css";

// Grenze Gotisch at one weight, with overlapping contours merged so outlined titles draw cleanly.
const gotisch = localFont({ src: "../grenze-gotisch-500.woff2", weight: "500", variable: "--font-gotisch", display: "swap" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

const description = "A fictional museum that only opens after dark. A concept website designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Afterlight, a museum for the night (concept)", template: "%s | Afterlight (concept)" },
  description,
  openGraph: { title: "Afterlight", description, siteName: "BotWeb concept projects", images: ["/afterlight/threads.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#000000" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${gotisch.variable} ${hanken.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll lerp={0.075} />
        <Corners />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="colophon">
          <p className="colophon-name" aria-hidden>Afterlight</p>
          <p>Afterlight is not a real museum. It is a concept project by <a target="_top" href="/work/afterlight">BotWeb</a>, a student group that builds websites for nonprofits and clubs. The artists, works and opening hours are fictional, and every image was made for this site.</p>
        </footer>
        <ReturnTab slug="afterlight" />
      </body>
    </html>
  );
}
