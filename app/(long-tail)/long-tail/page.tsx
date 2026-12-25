import Link from "next/link";
import s from "@/components/long-tail/long-tail.module.css";
import { Sky } from "@/components/long-tail/sky";
import { Thread } from "@/components/long-tail/thread";

export default function Page() {
  return (
    <>
      <Sky />
      <Thread>
        <section className={s.back}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/long-tail/beach-1100.webp" srcSet="/long-tail/beach-1100.webp 1100w, /long-tail/beach-2400.webp 2400w" sizes="(max-aspect-ratio: 6/5) 120vh, 100vw" width={2400} height={1992} alt="Someone alone on a wide beach with their arms up, a kite far above them" loading="lazy" />
          <h2 data-pass=".08 .42">When did you last look up for an hour?</h2>
        </section>
        <section className={s.sun}>
          <h2 data-pass=".96 .5">Sundays go like this</h2>
          <dl data-pass=".02 .7">
            <div><dt>2:00</dt><dd>Whoever’s first ties a ribbon to the fence. That’s the weather report.</dd></div>
            <div><dt>2:20</dt><dd>New people get a kite and a person. The person knows how to untangle things.</dd></div>
            <div><dt>3:30</dt><dd>Tea. Somebody’s kite is always still up there, tied to the gate.</dd></div>
            <div><dt>Sunset</dt><dd>We wind in. It takes longer than you’d think.</dd></div>
          </dl>
        </section>
        <section className={s.sock} data-pass=".94 .1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/long-tail/sock-1200.webp" srcSet="/long-tail/sock-1200.webp 1200w, /long-tail/sock-2400.webp 2400w" sizes="(max-width: 899px) 100vw, 84vw" width={2400} height={1600} alt="A huge striped tail arching over a beach while two people hold the kite" loading="lazy" />
          <p>Festival day, last September. It took nine people to launch and one gust to land.</p>
        </section>
        <section className={s.make} data-pass=".5 .06">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/long-tail/many-1400.webp" srcSet="/long-tail/many-700.webp 700w, /long-tail/many-1400.webp 1400w" sizes="(max-width: 899px) 100vw, 46vw" width={1400} height={1368} alt="Rows of orange and yellow diamond kites with light coming through them" loading="lazy" />
          <div>
            <h2>Two sticks, some string and the comics page</h2>
            <p>That’s all a kite is. The instructions change with the size you pick, and you can write on the tail.</p>
            <Link href="/long-tail/build">Build one by lunch</Link>
          </div>
        </section>
      </Thread>
    </>
  );
}
