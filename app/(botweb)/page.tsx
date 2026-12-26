import { Community } from "@/components/botweb/community";
import { Contact } from "@/components/botweb/contact";
import { Get } from "@/components/botweb/get";
import { Hero } from "@/components/botweb/hero";
import { Process } from "@/components/botweb/process";
import { Questions } from "@/components/botweb/questions";
import { Team } from "@/components/botweb/team";
import { Work } from "@/components/botweb/work";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <Community />
      <Work />
      <Get />
      <Process />
      <Team />
      <Questions />
      <Contact />
    </>
  );
}
