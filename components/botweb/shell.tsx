import { Analytics } from "@vercel/analytics/next";
import { Atkinson_Hyperlegible_Next, Dela_Gothic_One } from "next/font/google";
import "@/app/(botweb)/botweb.css";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { Arrive } from "./arrive";
import { SheetArrival } from "./enter-link";
import { Footer } from "./footer";
import { Header } from "./header";

const display = Dela_Gothic_One({ subsets: ["latin"], weight: "400", variable: "--font-dela", display: "swap" });
const text = Atkinson_Hyperlegible_Next({ subsets: ["latin"], adjustFontFallback: false, fallback: ["Verdana", "sans-serif"], variable: "--font-atkinson", display: "swap" });

/** The document around every BotWeb page. The 404 page sits outside the layouts, so it uses this too. */
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll anchors={false} />
        <Arrive />
        <SheetArrival />
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
