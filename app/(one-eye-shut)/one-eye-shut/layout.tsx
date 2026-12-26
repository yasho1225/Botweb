import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Familjen_Grotesk, Gasoek_One } from "next/font/google";
import { Dock } from "@/components/one-eye-shut/dock";
import { YardView } from "@/components/one-eye-shut/yard-view";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./one-eye-shut.css";

const gasoek = Gasoek_One({ subsets: ["latin"], weight: "400", variable: "--font-gasoek", display: "swap" });
const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-familjen", display: "swap" });
const description = "A fictional studio that makes pictures you can only see from one spot. A concept website designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "One Eye Shut, pictures that work from one spot (concept)", template: "%s | One Eye Shut (concept)" },
  description,
  openGraph: { title: "One Eye Shut (concept)", description, siteName: "BotWeb concept projects", images: ["/one-eye-shut/og.jpg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#a9cdec" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${gasoek.variable} ${familjen.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll lerp={0.1} />
        <YardView>
          <Dock />
          <main id="main" tabIndex={-1}>{children}</main>
        </YardView>
        <footer className="foot">
          <p>One Eye Shut is an invented studio and none of these pictures were ever painted. The site is a concept project by <a target="_top" href="/work/one-eye-shut">BotWeb</a>, a student group that builds websites for nonprofits and clubs. The yard was modelled and lit for it.</p>
        </footer>
        <ReturnTab slug="one-eye-shut" />
        <Analytics />
      </body>
    </html>
  );
}
