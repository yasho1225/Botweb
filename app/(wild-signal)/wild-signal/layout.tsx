import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Albert_Sans, Caprasimo } from "next/font/google";
import Link from "next/link";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./wild-signal.css";
import "@/components/shared/arrive.css";

const caprasimo = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-caprasimo", display: "swap" });
const albert = Albert_Sans({ subsets: ["latin"], variable: "--font-albert", display: "swap" });
const description = "A fictional wildlife initiative protecting natural quiet. A concept website designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Wild Signal, for the voices we drown out (concept)", template: "%s | Wild Signal (concept)" },
  description,
  openGraph: { title: "Wild Signal (concept)", description, siteName: "BotWeb concept projects", images: ["/wild-signal/whale.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0b1f8f" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${caprasimo.variable} ${albert.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll lerp={0.1} />
        <header className="ws-nav">
          <Link href="/wild-signal" className="ws-logo">Wild Signal</Link>
          <a target="_top" href="/work/wild-signal" className="ws-by">Concept by BotWeb</a>
          <nav aria-label="Main">
            <Link href="/wild-signal#dial">The dial</Link>
            <Link href="/wild-signal/quiet" className="ws-act">Get quieter</Link>
          </nav>
        </header>
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="shore">
          <p className="shore-big">Wild Signal is made up.<br />The noise isn’t.</p>
          <div>
            <p>This is a concept project by <a target="_top" href="/work/wild-signal">BotWeb</a>, a student group that builds websites for nonprofits and clubs. No such organization exists. Photographs are public domain (CC0) from the iNaturalist community, and the calls are synthesized sketches, not recordings.</p>
            <p>Real people do this work. Two places to start are Cornell’s <a href="https://www.birds.cornell.edu/ccb/elephant-listening-project/sound" rel="noopener">Elephant Listening Project</a> and <a href="https://www.fisheries.noaa.gov/feature-story/whales-world-sound" rel="noopener">NOAA Fisheries on whales and sound</a>. Neither is connected to this site.</p>
          </div>
        </footer>
        <ReturnTab slug="wild-signal" />
        <Analytics />
      </body>
    </html>
  );
}
