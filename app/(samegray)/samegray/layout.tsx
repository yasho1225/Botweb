import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Radio_Canada } from "next/font/google";
import localFont from "next/font/local";
import { Foot } from "@/components/samegray/foot";
import { Top } from "@/components/samegray/top";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./samegray.css";

const optician = localFont({ src: "../../../components/samegray/optician-sans.woff2", variable: "--font-optician", display: "swap" });
const radio = Radio_Canada({ subsets: ["latin"], variable: "--font-radio", display: "swap" });
const description = "A fictional research institute for seeing. Try six findings on your own eyes and take a short vision test. A concept website designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Samegray, a research institute for seeing (concept)", template: "%s | Samegray (concept)" },
  description,
  openGraph: { title: "Samegray (concept)", description, siteName: "BotWeb concept projects", images: ["/samegray/og.jpg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#e9c778" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${optician.variable} ${radio.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll lerp={0.14} />
        <Top />
        <main id="main" tabIndex={-1}>{children}</main>
        <Foot />
        <ReturnTab slug="samegray" />
        <Analytics />
      </body>
    </html>
  );
}
