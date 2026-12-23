import Link from "next/link";
import { DarkRoom } from "@/components/afterlight/dark-room";
import { Plan } from "@/components/afterlight/plan";
import { Rooms } from "@/components/afterlight/rooms";

export const metadata = { alternates: { canonical: "/afterlight" } };

export default function Page() {
  return (
    <>
      <DarkRoom />
      <section className="manifesto">
        <p className="mf-big">We open when the other museums close.</p>
        <p className="mf-small">Afterlight has no daytime. Five rooms, each with a single work made for the dark, and no labels bright enough to read before you have looked.</p>
      </section>
      <Rooms />
      <section className="building" aria-labelledby="plan-title">
        <h2 id="plan-title">Find your way by feel.</h2>
        <Plan />
        <Link href="/afterlight/visit" className="big-link">Plan a night</Link>
      </section>
    </>
  );
}
