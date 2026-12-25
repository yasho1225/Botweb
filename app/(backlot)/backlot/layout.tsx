import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import { Foot, Top } from "@/components/backlot/chrome";
import { ConceptBar } from "@/components/shared/concept-bar";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./backlot.css";

const wall = Mona_Sans({ subsets: ["latin"], variable: "--f-wall", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Backlot: the garden behind the laundromat", template: "%s | Backlot" },
  description: "A concept site by BotWeb. A community garden where you can find a free bed, see what’s ready to pick, and take some home.",
  robots: { index: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1c2614" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={wall.variable} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <ConceptBar name="Backlot" />
        <Top />
        <main id="main" tabIndex={-1}>{children}</main>
        <Foot />
      </body>
    </html>
  );
}
