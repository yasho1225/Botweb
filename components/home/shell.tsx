import { Analytics } from "@vercel/analytics/next";
import { Grandstander, Mona_Sans, Shantell_Sans, Young_Serif, Big_Shoulders, Bagel_Fat_One } from "next/font/google";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { Header } from "./header";
import "@/app/(botweb)/botweb.css";

/** One family does everything, from narrow to wide. */
const gothic = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--gothic", display: "swap" });

/** Only for the five sketches in the opening, fetched when one is shown. */
const garden = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--sk-garden", preload: false });
const tutoring = Shantell_Sans({ subsets: ["latin"], variable: "--sk-tutoring", preload: false });
const pantry = Bagel_Fat_One({ subsets: ["latin"], weight: "400", variable: "--sk-pantry", preload: false });
const sports = Big_Shoulders({ subsets: ["latin"], variable: "--sk-sports", preload: false });
const rescue = Grandstander({ subsets: ["latin"], variable: "--sk-rescue", preload: false });
const sketch = [garden, tutoring, pantry, sports, rescue].map((f) => f.variable).join(" ");

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${gothic.variable} ${sketch}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Analytics />
      </body>
    </html>
  );
}
