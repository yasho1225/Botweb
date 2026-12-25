import Link from "next/link";
import { Day } from "@/components/backstairs/day";
import { Stairs } from "@/components/backstairs/stairs";

export const metadata = { alternates: { canonical: "/backstairs" } };

export default function Page() {
  return (
    <>
      <Stairs />
      <Day />
      <section className="b-you">
        <h2>There’s an hour free on Sundays. It could be yours.</h2>
        <div><p>You don’t need records, a radio voice or a plan. Make a loop, give it a name and send us the link.</p><Link className="b-on" href="/backstairs/make">Make a show</Link></div>
      </section>
    </>
  );
}
