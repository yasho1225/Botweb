import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/botweb/shell";

export const metadata: Metadata = { title: "Page not found | BotWeb" };

/** Any address that doesn't exist, on BotWeb or inside an example site. */
export default function NotFound() {
  return (
    <Shell>
      <section className="doc" data-tone="light-solid">
        <h1>There’s no sign of this page.</h1>
        <div className="doc-body"><p>It may have moved, or the link may have a typo.</p><p><Link className="btn" href="/">Back to BotWeb</Link></p></div>
      </section>
    </Shell>
  );
}
