import { Analytics } from "@vercel/analytics/next";
import { Atkinson_Hyperlegible_Next, Dela_Gothic_One, Reenie_Beanie } from "next/font/google";
import "@/app/(botweb)/botweb.css";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { SheetArrival } from "./enter-link";
import { Footer } from "./footer";
import { Header } from "./header";

const display = Dela_Gothic_One({ subsets: ["latin"], weight: "400", variable: "--font-dela", display: "swap" });
const text = Atkinson_Hyperlegible_Next({ subsets: ["latin"], adjustFontFallback: false, fallback: ["Verdana", "sans-serif"], variable: "--font-atkinson", display: "swap" });

// The pen notes on the flyer.
const pen = Reenie_Beanie({ subsets: ["latin"], weight: "400", variable: "--font-pen", display: "swap", preload: false });

/** The document around every BotWeb page. The 404 page sits outside the layouts, so it uses this too. */
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${pen.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <SheetArrival />
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
