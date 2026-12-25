import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { Foot, Top } from "@/components/long-tail/chrome";
import { ConceptBar } from "@/components/shared/concept-bar";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./long-tail.css";

const kite = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-kite", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Long Tail: a Sunday kite club", template: "%s | Long Tail" },
  description: "A concept site by BotWeb. A kite club with a wind check, a kite you can build by lunch, and one you can fly on the screen.",
  robots: { index: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#a5b3ae" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={kite.variable} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <ConceptBar name="Long Tail" />
        <Top />
        <main id="main" tabIndex={-1}>{children}</main>
        <Foot />
      </body>
    </html>
  );
}
