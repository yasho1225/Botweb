import type { Metadata } from "next";
import { About } from "@/components/botweb/about";
import { Bill } from "@/components/botweb/bill";
import { Day } from "@/components/botweb/day";
import { Flyer } from "@/components/botweb/flyer";
import { Hero } from "@/components/botweb/hero";
import { Questions } from "@/components/botweb/questions";
import { Request } from "@/components/botweb/request";
import { Who } from "@/components/botweb/who";
import { Windows } from "@/components/botweb/windows";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Page() {
  return <><Hero /><Bill /><Flyer /><Windows /><Who /><Day /><About /><Questions /><Request /></>;
}
