import type { Metadata } from "next";
import { Wind } from "@/components/long-tail/wind";

export const metadata: Metadata = { title: "Wind" };

export default function Page() {
  return <Wind />;
}
