import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Rosarivo } from "next/font/google";
import Link from "next/link";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { LastAsk, Top } from "@/components/small-hours/chrome";
import { watches } from "@/components/small-hours/data";
import { siteUrl } from "@/lib/site";
import "./small-hours.css";

const rosarivo = Rosarivo({ subsets: ["latin"], weight: "400", variable: "--font-rosarivo", display: "swap" });
const description = "A fictional watchmaker. The watches have no hands: ask one, and it strikes your real time on two gongs. A concept website designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Small Hours, a watch you listen to (concept)", template: "%s | Small Hours (concept)" },
  description,
  openGraph: { title: "Small Hours (concept)", description, siteName: "BotWeb concept projects", images: ["/small-hours/og.jpg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#2a060d" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={rosarivo.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll lerp={0.12} />
        <Top />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="last">
          <LastAsk />
          <nav aria-label="Everything">
            {watches.map((w) => <Link key={w.slug} href={`/small-hours/watches/${w.slug}`}>{w.name}</Link>)}
            <Link href="/small-hours/your-minute">Your minute</Link>
            <Link href="/small-hours/workshop">Workshop</Link>
          </nav>
          <p>Small Hours is a concept project by <a target="_top" href="/work/small-hours">BotWeb</a>, a student group that builds websites for nonprofits and clubs. There is no such company, no such watches, and nothing here is for sale. The pictures are our own 3D renders. The history is real, and so is the time.</p>
        </footer>
        <ReturnTab slug="small-hours" />
        <Analytics />
      </body>
    </html>
  );
}
