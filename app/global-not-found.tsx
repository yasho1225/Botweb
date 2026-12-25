import type { Metadata } from "next";
import Link from "next/link";
import s from "@/components/home/case.module.css";
import { Shell } from "@/components/home/shell";

export const metadata: Metadata = { title: "Page not found | BotWeb" };

/** Any address that doesn't exist, on BotWeb or inside an example site. */
export default function NotFound() {
  return (
    <Shell>
      <section className={s.lost} data-tone="light">
        <h1>Lights are off</h1>
        <p>There’s no page at this address. It may have moved, or the link has a typo.</p>
        <Link href="/">Back to BotWeb</Link>
      </section>
    </Shell>
  );
}
