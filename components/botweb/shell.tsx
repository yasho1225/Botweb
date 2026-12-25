import { Analytics } from "@vercel/analytics/next";
import { Atkinson_Hyperlegible_Next, Bowlby_One } from "next/font/google";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { Footer } from "./footer";
import { Header } from "./header";
import "@/app/(botweb)/botweb.css";

const bowlby = Bowlby_One({ subsets: ["latin"], weight: "400", variable: "--font-bowlby", display: "swap" });
const atkinson = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-atkinson", display: "swap" });

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bowlby.variable} ${atkinson.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
