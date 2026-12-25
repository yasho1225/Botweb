import type { Metadata } from "next";
import Link from "next/link";
import { Season } from "@/components/pocketful/season";
import { Shelf } from "@/components/pocketful/shelf";
import { Tumble } from "@/components/pocketful/tumble";

export const metadata: Metadata = { alternates: { canonical: "/pocketful" } };

export default function Page() {
  return (
    <>
      <section className="hero">
        <h1 aria-label="Take a pocketful"><span aria-hidden>Take a</span> <span aria-hidden><span>pocket</span><span>ful</span></span></h1>
        <div className="hero-say"><p>We lend beans. Borrow a pocket in spring, grow them, and bring some back in autumn for the next person.</p><Link className="btn" href="#beans">Pick your beans</Link></div>
        <Tumble />
      </section>
      <Season />
      <Shelf />
      <section className="last"><h2>Twelve beans in. A few hundred out.</h2><p>That’s one good plant, more or less, and it’s why this works.</p><Link className="btn" href="/pocketful/pocket">Open your pocket</Link></section>
    </>
  );
}
