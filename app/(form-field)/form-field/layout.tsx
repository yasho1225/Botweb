import type { Metadata, Viewport } from "next";
import { Ysabeau } from "next/font/google";
import Link from "next/link";
import { Nav } from "@/components/form-field/nav";
import { ReturnTab } from "@/components/shared/return-tab";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./form-field.css";

const ysabeau = Ysabeau({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-ysabeau", display: "swap" });
const description = "A fictional architecture studio building with clay, reed, grass and wood. A concept website designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Form / Field, architecture from the ground up (concept)", template: "%s | Form / Field (concept)" },
  description,
  openGraph: { title: "Form / Field", description, siteName: "BotWeb concept projects", images: ["/form-field/turf-house.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#17100b" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={ysabeau.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll lerp={0.09} />
        <Nav />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="ground-floor">
          <p>Form / Field is a fictional studio, and it has built nothing. The photographs show real places that other people made. <Link href="/form-field/studio#photographs">See who took them</Link>.</p>
          <p>A concept project by <a target="_top" href="/work/form-field">BotWeb</a>, a student group that builds websites for nonprofits and clubs.</p>
        </footer>
        <ReturnTab slug="form-field" />
      </body>
    </html>
  );
}
