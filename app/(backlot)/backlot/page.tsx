import Link from "next/link";
import s from "@/components/backlot/backlot.module.css";
import { beds } from "@/components/backlot/beds";
import { Open } from "@/components/backlot/open";
import { Ground, Plot } from "@/components/backlot/plot";
import { Season } from "@/components/backlot/season";

export default function Page() {
  return (
    <>
      <Open />
      <Season />
      <section className={s.box}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/backlot/box-1200.webp" srcSet="/backlot/box-1200.webp 1200w, /backlot/box-2400.webp 2400w" sizes="100vw" width={2400} height={1600} alt="A wooden box of tomatoes, onions, pea shoots and garlic, seen from above" loading="lazy" />
        <div>
          <h2>Take some home</h2>
          <p>There’s a box by the gate. Whatever’s in it is for whoever’s passing. You don’t have to garden here, sign anything, or explain.</p>
        </div>
      </section>
      <Ground className={s.peek}>
        <div className={s.three}>{[4, 3, 1].map((i) => <Plot key={i} b={beds[i]} />)}</div>
        <h2><Link href="/backlot/beds">See the whole garden from above</Link></h2>
      </Ground>
    </>
  );
}
