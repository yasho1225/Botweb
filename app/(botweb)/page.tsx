import { Contact } from "@/components/botweb/contact";
import { Hero } from "@/components/botweb/hero";
import { Process } from "@/components/botweb/process";
import { Questions } from "@/components/botweb/questions";
import { Why } from "@/components/botweb/why";
import { Work } from "@/components/botweb/work";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <Why />
      <Process />
      <Work />
      <Questions />
      <Contact />
    </>
  );
}
