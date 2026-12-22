import { Apart } from "@/components/outpace/apart";
import { OutHero } from "@/components/outpace/hero";
import { Lanes } from "@/components/outpace/lanes";
import { Lap } from "@/components/outpace/lap";
import { Spin } from "@/components/outpace/spin";
import { Ticker } from "@/components/outpace/ticker";

export const metadata = { alternates: { canonical: "/outpace" } };

export default function Page() {
  return (
    <>
      <OutHero />
      <Ticker text="This line runs at your pace. Change it on the bar below. " />
      <Spin />
      <Apart />
      <Lap />
      <Lanes />
    </>
  );
}
