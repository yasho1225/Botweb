import type { Metadata } from "next";
import { Planetarium } from "@/components/dimmer/planetarium";

export const metadata: Metadata = { title: "Tonight’s sky", description: "Look around the real night sky, slide through the hours, and turn the town lights up to see what you lose.", alternates: { canonical: "/dimmer/tonight" } };
export default function Page() { return <Planetarium />; }
