import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/botweb/shell";

export const metadata: Metadata = { title: "Page not found | BotWeb" };

/** Any address that doesn't exist, on BotWeb or inside an example site. */
export default function NotFound() {
  return (
    <Shell>
      <section className="lost">
        <div className="scrap">
          <h1>Somebody took this one.</h1>
          <p className="lede">The page isn’t here. It may have moved, or the link may have a typo.</p>
        </div>
        <Link className="btn" href="/">Back to the wall</Link>
      </section>
    </Shell>
  );
}
