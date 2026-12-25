import Link from "next/link";
import { Envelope } from "@/components/slowpost/envelope";
import { Friday } from "@/components/slowpost/friday";
import { people } from "@/components/slowpost/people";

export const metadata = { alternates: { canonical: "/slowpost" } };

export default function Page() {
  return (
    <>
      <Envelope />
      <section id="people" className="s-people">
        <h2>Six mailboxes are empty this week</h2>
        <ul>
          {people.map((p, i) => (
            <li key={p.id} style={{ "--c": p.color, "--i": i } as React.CSSProperties}>
              <Link href={`/slowpost/write?to=${p.id}`}>
                <strong>{p.name}</strong>
                <span>likes {p.likes}</span>
                <em>Write to {p.name}</em>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section id="friday" className="s-friday">
        <h2>Then it takes a walk</h2>
        <ol>
          <li><b>Thursday</b><p>A volunteer reads every letter, both ways. Last names, addresses and phone numbers stay out.</p></li>
          <li><b><Friday /></b><p>We carry the bundle up Maple Row and stay to read them aloud for anyone who’d like that.</p></li>
          <li><b>About two weeks later</b><p>There’s an envelope with your name on it. It may contain a recipe with one thing missing.</p></li>
        </ol>
      </section>
      <section className="s-end"><h2><Link href="/slowpost/write">Dear…</Link></h2></section>
    </>
  );
}
