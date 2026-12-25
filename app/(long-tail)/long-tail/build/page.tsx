import type { Metadata } from "next";
import { Build } from "@/components/long-tail/build";

export const metadata: Metadata = { title: "Build a kite" };

export default function Page() {
  return <Build />;
}
