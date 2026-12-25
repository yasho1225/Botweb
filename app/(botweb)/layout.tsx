import type { Metadata, Viewport } from "next";
import { Shell } from "@/components/botweb/shell";
import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { siteUrl } from "@/lib/site";

const TITLE = "BotWeb: free websites for nonprofits, clubs and community groups";
const DESCRIPTION =
  "Student volunteers who design, build and launch free websites for nonprofits, school clubs and community groups. See four concept sites and request yours.";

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
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Your group, in giant red and cream letters on a barley hill under a blue sky." }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.jpg"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0f55b8" };

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "BotWeb",
  url: siteUrl,
  description: DESCRIPTION,
  email: PRIMARY_CONTACT_EMAIL,
  sameAs: ["https://www.instagram.com/botweb.development/", "https://www.linkedin.com/company/botweb/"],
  knowsAbout: ["Web design", "Accessible websites", "Nonprofit technology"],
};

export default function BotWebLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell>
      {children}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
    </Shell>
  );
}
