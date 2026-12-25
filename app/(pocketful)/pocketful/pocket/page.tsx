import type { Metadata } from "next";
import { Reserve } from "@/components/pocketful/reserve";

export const metadata: Metadata = { title: "Your pocket", description: "The beans you’ve picked.", alternates: { canonical: "/pocketful/pocket" } };
export default function Page() { return <Reserve />; }
