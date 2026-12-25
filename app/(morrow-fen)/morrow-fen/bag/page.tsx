import type { Metadata } from "next";
import { Bag } from "@/components/morrow-fen/bag";

export const metadata: Metadata = { title: "Your bag", description: "What you’ve put aside.", alternates: { canonical: "/morrow-fen/bag" } };
export default function Page() { return <Bag />; }
