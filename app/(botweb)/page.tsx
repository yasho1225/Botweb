import { Contact } from "@/components/botweb/contact";
import { Hero } from "@/components/botweb/hero";
import { Mission } from "@/components/botweb/mission";
import { Process } from "@/components/botweb/process";
import { Questions } from "@/components/botweb/questions";
import { Work } from "@/components/botweb/work";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      <Mission />
      <Process />
      <Questions />
      <Contact />
    </>
  );
}
