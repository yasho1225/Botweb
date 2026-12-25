import type { Metadata } from "next";
import s from "@/components/backlot/backlot.module.css";
import { Dates } from "@/components/backlot/dates";

export const metadata: Metadata = { title: "Saturdays" };

export default function Page() {
  return (
    <section className={s.sat}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/backlot/couple-1400.webp" srcSet="/backlot/couple-700.webp 700w, /backlot/couple-1400.webp 1400w" sizes="(max-width: 899px) 100vw, 50vw" width={1400} height={1638} alt="Two people working side by side among raised beds, under a grape vine" />
      <div>
        <h1>Come on a Saturday</h1>
        <p>Nine to noon. We have spare gloves in every size and a kettle in the shed. If you’ve never grown anything, somebody will hand you a trowel and stand next to you.</p>
        <Dates />
        <p>The gate is wide and the paths are flat. Dogs can come if they don’t dig.</p>
      </div>
    </section>
  );
}
