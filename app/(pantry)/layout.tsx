import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Figtree, Young_Serif } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./pantry.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const young = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--font-young", display: "swap" });
const title = "Elm Street Pantry (example by BotWeb)";
const description = "An example website for a made-up food pantry, designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  // Made up, so it should never turn up when someone searches for food near them.
  robots: { index: false, follow: true },
  alternates: { canonical: "/examples/elm-street-pantry" },
  openGraph: { title, description, siteName: "BotWeb", images: [{ url: "/og-pantry.jpg", width: 1200, height: 630, alt: "A bag of groceries under a lamp. Its shadow is a table full of people. One bag. A whole table." }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-pantry.jpg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#082517" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${figtree.variable} ${young.variable}`} suppressHydrationWarning><body>{children}<Analytics /></body></html>;
}
