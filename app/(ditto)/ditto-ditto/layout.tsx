import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Dela_Gothic_One, Familjen_Grotesk } from "next/font/google";
import { Ink } from "@/components/ditto/ink";
import { ReturnTab } from "@/components/shared/return-tab";
import { siteUrl } from "@/lib/site";
import "./ditto.css";

const dela = Dela_Gothic_One({ subsets: ["latin"], weight: "400", variable: "--font-dela", display: "swap" });
const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-familjen", display: "swap" });
const description = "A made-up poster studio that prints everything in two inks. Swap them and the site reprints itself. A concept website by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl), title: { default: "Ditto Ditto, a two-ink poster studio (concept)", template: "%s | Ditto Ditto (concept)" }, description,
  openGraph: { title: "Ditto Ditto (concept)", description, siteName: "BotWeb concept projects", images: ["/work/ditto-ditto.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fffdf6" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dela.variable} ${familjen.variable}`}><body>
      <a className="skip" href="#main">Skip to content</a>
      <Ink><main id="main" tabIndex={-1}>{children}</main></Ink>
      <ReturnTab /><Analytics />
    </body></html>
  );
}
