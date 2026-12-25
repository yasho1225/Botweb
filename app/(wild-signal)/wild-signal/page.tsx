import Link from "next/link";
import { ArtImage } from "@/components/shared/art-image";
import { Dial } from "@/components/wild-signal/dial";
import { WildHero } from "@/components/wild-signal/hero";
import { Noise } from "@/components/wild-signal/noise";

export const metadata = { alternates: { canonical: "/wild-signal" } };

export default function Page() {
  return (
    <>
      <WildHero />
      <Noise />
      <Dial />
      <section className="flock">
        <ArtImage src="/wild-signal/cranes.webp" tall="/wild-signal/cranes-tall.webp" alt="Cranes flying in a loose line through a violet evening sky." />
        <div>
          <h2>Quiet is a habitat.</h2>
          <p>It can be protected like a forest, and it comes back faster than one. Switch off the source and it is there again the same day.</p>
          <Link href="/wild-signal/quiet" className="pill">Get quieter</Link>
        </div>
      </section>
    </>
  );
}
