import type { Metadata } from "next";
import { Keep } from "@/components/small-hours/keep";
import { Request } from "@/components/small-hours/request";

const description = "Choose the minute to be engraved, choose the voice, and ask for a watch. A concept form: nothing is sent.";
export const metadata: Metadata = { title: "Your minute", description, alternates: { canonical: "/small-hours/your-minute" } };

export default function Page() {
  return (
    <>
      <Keep title="Which minute?">
        <p>Long lines are hours, pairs are quarters, short lines are minutes. The watch doesn’t know morning from night. You will.</p>
      </Keep>
      <Request />
    </>
  );
}
