import { Contact } from "@/components/botweb/contact";
import { Get } from "@/components/botweb/get";
import { Hero, Late, Who } from "@/components/botweb/hero";
import { Process } from "@/components/botweb/process";
import { Questions } from "@/components/botweb/questions";
import { Team } from "@/components/botweb/team";
import { Village } from "@/components/botweb/village";
import { Work } from "@/components/botweb/work";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Village />
      <Hero />
      <Late />
      <Who />
      <Work />
      <Process />
      <Get />
      <Team />
      <Questions />
      <Contact />
    </>
  );
}
