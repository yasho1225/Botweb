import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./pantry.css";

const sofia = Sofia_Sans({ subsets: ["latin"], variable: "--font-sofia", display: "swap" });
const sign = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-sign", display: "swap" });
const title = "Elm Street Pantry (example by BotWeb)";
const description = "An example website for a made-up food pantry, designed and built by BotWeb.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  // Made up, so it should never turn up when someone searches for food near them.
  robots: { index: false, follow: true },
  alternates: { canonical: "/examples/elm-street-pantry" },
  openGraph: { title, description, siteName: "BotWeb", images: ["/og.png"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#12150f" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${sofia.variable} ${sign.variable}`} suppressHydrationWarning><body>{children}</body></html>;
}
