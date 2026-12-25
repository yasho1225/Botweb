import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Figtree, Fredoka } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./pantry.css";
import "@/components/shared/arrive.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const fredoka = Fredoka({ subsets: ["latin"], weight: "700", variable: "--font-fredoka", display: "swap" });
const title = "Elm Street Pantry (example by BotWeb)";
const description = "An example website for a made-up food pantry, designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  // Made up, so it should never turn up when someone searches for food near them.
  robots: { index: false, follow: true },
  alternates: { canonical: "/examples/elm-street-pantry" },
  openGraph: { title, description, siteName: "BotWeb", images: [{ url: "/og-pantry-grain.jpg", width: 1200, height: 630, alt: "Free groceries, every Saturday, spelled in grains of rice on a dark green field." }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-pantry-grain.jpg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#082517" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${figtree.variable} ${fredoka.variable}`} suppressHydrationWarning><body>{children}<Analytics /></body></html>;
}
