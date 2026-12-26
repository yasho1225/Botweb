import { Analytics } from "@vercel/analytics/next";
import { Londrina_Solid, Radio_Canada_Big } from "next/font/google";
import "@/app/(botweb)/botweb.css";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { SheetArrival } from "./enter-link";
import { Footer } from "./footer";
import { Header } from "./header";

const text = Radio_Canada_Big({ subsets: ["latin"], variable: "--font-canada", display: "swap" });
const title = Londrina_Solid({ subsets: ["latin"], weight: ["400", "900"], variable: "--font-londrina", display: "swap" });

/** The document around every BotWeb page. The 404 page sits outside the layouts, so it uses this too. */
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${title.variable}`}>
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
