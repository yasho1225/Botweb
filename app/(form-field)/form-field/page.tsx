import Image from "next/image";
import { opening } from "@/components/form-field/data";
import { Layers } from "@/components/form-field/layers";

export const metadata = { alternates: { canonical: "/form-field" } };

export default function Page() {
  return (
    <div className="cut">
      <div className="cut-scene"><div><Image src={opening.house.src} alt={opening.house.alt} fill priority sizes="(max-aspect-ratio: 1/1) 215vw, 100vw" /></div></div>
      {/* The ground slides up over the house as you scroll, the way it looks from inside the hole. */}
      <div className="cut-ground">
        <Image className="cut-earth" src={opening.earth.src} alt="" width={2600} height={1234} priority sizes="(max-width: 700px) 1400px, 112vw" />
        <h1>Buildings made from the ground they stand on.</h1>
        <section className="dig" id="projects" aria-labelledby="dig-title">
          <h2 id="dig-title">We start by digging a hole. What comes out decides what goes up.</h2>
          <Layers />
        </section>
      </div>
    </div>
  );
}
