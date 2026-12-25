import { Analytics } from "@vercel/analytics/next";
import { SmoothScroll } from "@/components/shared/smooth-scroll";
import { fonts } from "./fonts";
import { Header } from "./header";
import "@/app/(botweb)/botweb.css";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fonts} data-scroll-behavior="smooth">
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
