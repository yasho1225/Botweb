import type { Metadata } from "next";
import { Open } from "@/components/botweb/open";
import { Questions } from "@/components/botweb/questions";
import { Request } from "@/components/botweb/request";
import { NameProvider } from "@/components/botweb/sign/name";
import { Stage } from "@/components/botweb/sign/stage";
import { Work } from "@/components/botweb/work";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Page() {
  return <NameProvider><Stage /><Open /><Work /><Questions /><Request /></NameProvider>;
}
