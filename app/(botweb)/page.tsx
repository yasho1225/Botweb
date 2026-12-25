import { How } from "@/components/home/how";
import { Questions } from "@/components/home/questions";
import { Stage } from "@/components/home/stage";
import { Start } from "@/components/home/start";
import { Who } from "@/components/home/who";
import { Words } from "@/components/home/words";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Stage />
      <Who />
      <How />
      <Words />
      <Questions />
      <Start />
    </>
  );
}
