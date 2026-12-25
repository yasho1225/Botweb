import type { Metadata } from "next";
import { Calendar } from "@/components/dimmer/calendar";

export const metadata: Metadata = { title: "Dark nights" };

export default function Page() {
  return <Calendar />;
}
