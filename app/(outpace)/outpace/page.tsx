import { OutHero } from "@/components/outpace/hero";
import { Lanes } from "@/components/outpace/lanes";
import { Pace } from "@/components/outpace/pace";

export const metadata = { alternates: { canonical: "/outpace" } };

export default function Page() {
  return (
    <>
      <OutHero />
      <Pace />
      <Lanes />
    </>
  );
}
