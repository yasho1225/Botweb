import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Anybody, Archivo } from "next/font/google";
import { Bar } from "@/components/outpace/bar";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./outpace.css";
import "@/components/shared/arrive.css";

const anybody = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });
const description = "A fictional running brand. Set your pace, see your finish times and find the shoe that fits the run. A concept website designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Outpace, go before you’re ready (concept)", template: "%s | Outpace (concept)" },
  description,
  openGraph: { title: "Outpace (concept)", description, siteName: "BotWeb concept projects", images: ["/outpace/dawn-road.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0b1015" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anybody.variable} ${archivo.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll lerp={0.12} />
        <Bar />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="last">
          <p>Keep going.</p>
          <div>
            <p>Outpace is a concept project by <a target="_top" href="/work/outpace">BotWeb</a>, a student group that builds websites for nonprofits and clubs. There is no such company, no such shoes, and nothing here is for sale.</p>
            <p>The photographs are real runs by people who have nothing to do with Outpace. They were taken by Lucas Favre, Felix Yu, Rhys Wang, Lucas Canino, Daniel Dan and Lucas van Oort, and shared on Unsplash.</p>
            <p>Finish times assume you hold the same speed all the way. Nobody does.</p>
          </div>
        </footer>
        <ReturnTab slug="outpace" />
        <Analytics />
      </body>
    </html>
  );
}
