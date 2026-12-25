import type { Metadata } from "next";
import { Press } from "@/components/ditto/press";

export const metadata: Metadata = { title: "Print your own", description: "Set up to four words, pick a picture and two inks, and download a poster. A BotWeb concept.", alternates: { canonical: "/ditto-ditto/press" } };

export default function Page() {
  return <><Press /><p className="fine">Your poster is made in your browser and never sent anywhere. Ditto Ditto is a fictional studio, designed and built by <a href="/#work">BotWeb</a>.</p></>;
}
