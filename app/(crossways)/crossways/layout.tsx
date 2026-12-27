import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Overpass } from "next/font/google";
import { Forest } from "@/components/crossways/forest";
import { Gantry } from "@/components/crossways/gantry";
import { StopTraffic } from "@/components/crossways/traffic";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./crossways.css";

const overpass = Overpass({ subsets: ["latin"], variable: "--font-overpass", display: "swap" });
const description = "A fictional nonprofit that builds bridges, tunnels and rope walks so animals can get past a highway alive. A concept website designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Crossways, wildlife crossings (concept)", template: "%s | Crossways (concept)" },
  description,
  openGraph: { title: "Crossways (concept)", description, siteName: "BotWeb concept projects", images: ["/crossways/og.jpg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#dfe0ea" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={overpass.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll lerp={0.12} />
        <Gantry />
        <main id="main" tabIndex={-1}>{children}</main>
        <Forest />
        <StopTraffic />
        <ReturnTab slug="crossways" />
        <Analytics />
      </body>
    </html>
  );
}
