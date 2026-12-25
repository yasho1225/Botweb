import type { Metadata } from "next";
import { Garden } from "@/components/backlot/garden";

export const metadata: Metadata = { title: "Beds" };

export default function Page() {
  return <Garden />;
}
