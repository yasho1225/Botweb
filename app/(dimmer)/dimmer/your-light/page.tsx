import type { Metadata } from "next";
import { Fixture } from "@/components/dimmer/fixture";

export const metadata: Metadata = { title: "Your light" };

export default function Page() {
  return <Fixture />;
}
