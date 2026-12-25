import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Ysabeau } from "next/font/google";
import { Nav } from "@/components/form-field/nav";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./form-field.css";
import "@/components/shared/arrive.css";

const ysabeau = Ysabeau({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-ysabeau", display: "swap" });
const description = "A fictional architecture studio building with earth, timber and reed. A concept website designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Form / Field, architecture from the ground up (concept)", template: "%s | Form / Field (concept)" },
  description,
  openGraph: { title: "Form / Field (concept)", description, siteName: "BotWeb concept projects", images: ["/form-field/marsh.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#dbe6ea" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={ysabeau.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll lerp={0.09} />
        <Nav />
        <nav className="ls-by" aria-label="About this concept"><a target="_top" href="/work/form-field">Concept by BotWeb</a></nav>
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="ground-floor">
          <p>Form / Field is a fictional studio, and none of these buildings exist. The site is a concept project by <a target="_top" href="/work/form-field">BotWeb</a>, a student group that builds websites for nonprofits and clubs. Every building was modeled and rendered for it.</p>
        </footer>
        <ReturnTab slug="form-field" />
        <Analytics />
      </body>
    </html>
  );
}
