import { Apart } from "@/components/outpace/apart";
import { OutHero } from "@/components/outpace/hero";
import { Lanes } from "@/components/outpace/lanes";
import { Lap } from "@/components/outpace/lap";
import { Spin } from "@/components/outpace/spin";

export const metadata = { alternates: { canonical: "/outpace" } };

export default function Page() {
  return (
    <>
      <OutHero />
      <Spin />
      <Apart />
      <Lanes />
      <Lap />
    </>
  );
}
