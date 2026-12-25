import { Hero } from "@/components/dimmer/hero";
import { NextNight } from "@/components/dimmer/next-night";
import { Streets } from "@/components/dimmer/streets";
import { Valley } from "@/components/dimmer/valley";
import s from "@/components/dimmer/dimmer.module.css";

export default function Page() {
  return (
    <>
      <Hero />
      <section className={s.say}>
        <p className="big">We like lights. We want them <em>on the ground</em>, where people walk, and <i>nothing but dark</i> above that.</p>
      </section>
      <Valley />
      <Streets />
      <NextNight />
    </>
  );
}
