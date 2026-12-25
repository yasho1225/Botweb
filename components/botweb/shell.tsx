import { Analytics } from "@vercel/analytics/next";
import { Atkinson_Hyperlegible_Next, Rakkas } from "next/font/google";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { Footer } from "./footer";
import { Header } from "./header";
import "@/app/(botweb)/botweb.css";

const rakkas = Rakkas({ subsets: ["latin"], weight: "400", variable: "--font-rakkas", display: "swap" });
const atkinson = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-atkinson", display: "swap" });

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${rakkas.variable} ${atkinson.variable}`}>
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
