import type { Metadata } from "next";
import { PosterWall } from "@/components/ditto/wall";

export const metadata: Metadata = { alternates: { canonical: "/ditto-ditto" } };

export default function Page() {
  return (
    <>
      <h1 className="sr-only">Ditto Ditto, a poster studio with two inks</h1>
      <PosterWall />
      <p className="hint"><span>Drag the wall. Change the inks.</span> <span className="more">Ditto Ditto isn’t a real studio. It’s a concept by <a href="/#work">BotWeb</a>.</span></p>
    </>
  );
}
