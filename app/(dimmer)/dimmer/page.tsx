import Link from "next/link";
import { Hero } from "@/components/dimmer/hero";
import { Lamp } from "@/components/dimmer/lamp";
import { Walks } from "@/components/dimmer/walks";

export const metadata = { alternates: { canonical: "/dimmer" } };

export default function Page() {
  return (
    <>
      <Hero />
      <Lamp />
      <Walks />
      <section className="d-end">
        <h2><Link href="/dimmer/tonight">Go outside.<br />Or start here.</Link></h2>
        <p>Dimmer is a handful of neighbors in Alder Fork with a ladder, a box of amber bulbs and permission slips. We knock, we ask, we climb. The lamp stays yours.</p>
      </section>
      <footer className="d-foot">
        <p>Alder Fork, Dimmer and everyone in it are made up by <a href="/#work" target="_top">BotWeb</a>, a student group that builds websites for nonprofits and clubs. The stars are real: 5,044 of them, from the <a href="https://github.com/ofrohn/d3-celestial" rel="noopener">d3-celestial</a> catalog. Star counts are our estimate of what a town’s glow hides.</p>
      </footer>
    </>
  );
}
