import type { Metadata, Viewport } from "next";
import { Imbue, Newsreader } from "next/font/google";
import { Chrome } from "@/components/dimmer/chrome";
import { ConceptBar } from "@/components/shared/concept-bar";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./dimmer.css";

const night = Imbue({ subsets: ["latin"], axes: ["opsz"], variable: "--f-night", display: "swap" });
const text = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--f-text", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Dimmer: a town turning its lights down", template: "%s | Dimmer" },
  description: "A concept site by BotWeb. Neighbors in a lake town turn their lights down, one street at a time, to get the stars back.",
  robots: { index: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#06080f" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${night.variable} ${text.variable}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <ConceptBar name="Dimmer" />
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}
