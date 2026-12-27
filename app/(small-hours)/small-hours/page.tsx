import { Feeler } from "@/components/small-hours/feeler";
import { Hero } from "@/components/small-hours/hero";
import { Keep } from "@/components/small-hours/keep";
import { Lesson } from "@/components/small-hours/lesson";
import { Voices } from "@/components/small-hours/voices";

export const metadata = { alternates: { canonical: "/small-hours" } };

export default function Page() {
  return (
    <>
      <Hero />
      <Feeler />
      <Lesson />
      <Voices />
      <Keep link title="It keeps one minute for you.">
        <p>Somebody was born, or said yes, or came home. Give us the minute, and we cut the way it sounds into the steel, where only you will look.</p>
      </Keep>
    </>
  );
}
