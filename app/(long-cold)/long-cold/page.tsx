import type { Metadata } from "next";
import Link from "next/link";
import { Chart } from "@/components/long-cold/chart";
import { Core } from "@/components/long-cold/core";

export const metadata: Metadata = { alternates: { canonical: "/long-cold" } };

export default function Page() {
  return (
    <>
      <Core />
      <section className="up" id="record" aria-labelledby="record-title">
        <h2 id="record-title">Now lay it on its side.</h2>
        <p>Eight ice ages, eight thaws, and never once above 300. Then the last hundred years or so, which is the part drawn in red.</p>
        <Chart />
      </section>
      <section className="doors">
        <Link className="big" href="/long-cold/how-we-know">How do you read a bubble?</Link>
        <p>The Long Cold isn’t a real archive. It’s a concept website by <a href="/#work">BotWeb</a>. The measurements are real: ice core readings compiled by <a href="https://doi.org/10.1002/2014GL061957" rel="noopener">Bereiter and colleagues (2015)</a>, and the 2025 average from <a href="https://gml.noaa.gov/ccgg/trends/" rel="noopener">NOAA’s Mauna Loa record</a>.</p>
      </section>
    </>
  );
}
