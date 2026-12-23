import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/botweb/shell";

export const metadata: Metadata = { title: "Page not found | BotWeb" };

/** Any address that doesn't exist, on BotWeb or inside an example site. */
export default function NotFound() {
  return (
    <Shell>
      <section className="sheet-pad paper-blue lost">
        <h1 className="big">This page isn’t here.</h1>
        <p className="lede">It may have moved, or the link may have a typo.</p>
        <Link className="btn" href="/">Back to BotWeb</Link>
      </section>
    </Shell>
  );
}
