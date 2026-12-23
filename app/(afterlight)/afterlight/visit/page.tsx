import type { Metadata } from "next";
import { Night } from "@/components/afterlight/night";

export const metadata: Metadata = { title: "Plan a night", description: "Pick an hour after dark and see which of the five rooms are open. Part of Afterlight, a fictional night museum by BotWeb.", alternates: { canonical: "/afterlight/visit" } };

export default function Page() {
  return (
    <div className="visit">
      <h1>Come late.</h1>
      <Night />
      <div className="visit-notes">
        <section><h2>Getting in</h2><p>There are no tickets and no queue. Knock. If this museum existed, someone would hand you a lamp.</p></section>
        <section><h2>If the dark is hard for you</h2><p>Every room can be visited with the lights raised between 6 and 7 pm. Floors are level, a lift reaches all five rooms, and a guide can walk with you at any hour.</p></section>
        <section><h2>Leave outside</h2><p>Phones, umbrellas, opinions about what counts as art.</p></section>
      </div>
    </div>
  );
}
