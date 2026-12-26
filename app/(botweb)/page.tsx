import { Contact } from "@/components/botweb/contact";
import { Get } from "@/components/botweb/get";
import { Hero } from "@/components/botweb/hero";
import { OpenLate, Who } from "@/components/botweb/open-late";
import { Process } from "@/components/botweb/process";
import { Questions } from "@/components/botweb/questions";
import { Team } from "@/components/botweb/team";
import { Town } from "@/components/botweb/town";
import { Work } from "@/components/botweb/work";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Town />
      <Hero />
      <OpenLate />
      <Who />
      <Work />
      <Get />
      <Process />
      <Team />
      <Questions />
      <Contact />
    </>
  );
}
