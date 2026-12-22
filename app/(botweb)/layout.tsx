import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Dela_Gothic_One } from "next/font/google";
import { SheetArrival } from "@/components/botweb/enter-link";
import { Footer } from "@/components/botweb/footer";
import { Header } from "@/components/botweb/header";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { siteUrl } from "@/lib/site";
import "./botweb.css";

const display = Dela_Gothic_One({ subsets: ["latin"], weight: "400", variable: "--font-dela", display: "swap" });
const text = Atkinson_Hyperlegible_Next({ subsets: ["latin"], adjustFontFallback: false, fallback: ["Verdana", "sans-serif"], variable: "--font-atkinson", display: "swap" });

const TITLE = "BotWeb: websites for people doing good";
const DESCRIPTION =
  "Student volunteers who design and build websites and AI chatbots for nonprofits, school clubs and community groups. We don’t charge for our work.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: TITLE, template: "%s | BotWeb" },
  description: DESCRIPTION,
  applicationName: "BotWeb",
  openGraph: {
    type: "website",
    siteName: "BotWeb",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "BotWeb. We build websites for people doing good." }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.png"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#74c0ff" };

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "BotWeb",
  url: siteUrl,
  description: DESCRIPTION,
  email: PRIMARY_CONTACT_EMAIL,
  sameAs: ["https://www.instagram.com/botweb.development/", "https://www.linkedin.com/company/botweb/"],
  knowsAbout: ["Web design", "AI chatbots", "Nonprofit technology"],
};

export default function BotWebLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <SheetArrival />
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      </body>
    </html>
  );
}
