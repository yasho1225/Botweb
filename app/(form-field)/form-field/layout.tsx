import type { Metadata, Viewport } from "next";
import { Ysabeau } from "next/font/google";
import { Nav } from "@/components/form-field/nav";
import { World } from "@/components/form-field/world";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./form-field.css";

const ysabeau = Ysabeau({ subsets: ["latin"], variable: "--font-ysabeau", display: "swap" });
const description = "A fictional architecture studio that draws buildings for places that don’t exist. A concept website designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Form / Field, buildings for places that don’t exist (concept)", template: "%s | Form / Field (concept)" },
  description,
  openGraph: { title: "Form / Field", description, siteName: "BotWeb concept projects", images: ["/form-field/sheet.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#180402" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={ysabeau.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll lerp={0.09} />
        <World />
        <Nav />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="ground-floor" data-cover>
          <p>Form / Field is a fictional studio. It has built nothing, and its buildings are shapes drawn by your browser.</p>
          <p>A concept project by <a target="_top" href="/work/form-field">BotWeb</a>, a student group that builds websites for nonprofits and clubs.</p>
        </footer>
        <ReturnTab slug="form-field" />
      </body>
    </html>
  );
}
