import { LongSection } from "@/components/form-field/long-section";
import { Materials } from "@/components/form-field/materials";

export const metadata = { alternates: { canonical: "/form-field" } };

export default function Page() {
  return (
    <>
      <LongSection />
      <section className="belief"><p>We start every project by digging a hole. What comes out of it usually decides what goes up.</p></section>
      <section className="walls" aria-labelledby="walls-title">
        <h2 id="walls-title">Four walls</h2>
        <Materials />
      </section>
    </>
  );
}
