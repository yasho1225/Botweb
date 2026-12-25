import type { Metadata } from "next";
import { Maker } from "@/components/backstairs/maker";

export const metadata: Metadata = { title: "Make a show", description: "Five sounds, sixteen steps and a name. The link you copy holds the whole show.", alternates: { canonical: "/backstairs/make" } };
export default function Page() { return <Maker />; }
