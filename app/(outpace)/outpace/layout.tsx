import type { Metadata, Viewport } from "next";
import { Anybody, Archivo } from "next/font/google";
import { Bar } from "@/components/outpace/bar";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./outpace.css";

const anybody = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });
const description = "A fictional running brand with shoes you can turn, take apart and match to your pace. A concept website designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Outpace, running shoes you can take apart (concept)", template: "%s | Outpace (concept)" },
  description,
  openGraph: { title: "Outpace", description, siteName: "BotWeb concept projects", images: ["/outpace/racer-hero.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#cfc6ff" };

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
            <p>Outpace is a concept project by <a target="_top" href="/work/outpace">BotWeb</a>, a student group that builds websites for nonprofits and clubs. There is no such company, the shoes are 3D models we made, and nothing here is for sale.</p>
            <p>Pace times assume you hold the same speed all the way. Nobody does.</p>
          </div>
        </footer>
        <ReturnTab slug="outpace" />
      </body>
    </html>
  );
}
