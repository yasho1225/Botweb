import Link from "next/link";
import { Home } from "@/components/one-eye-shut/home";

export const metadata = { alternates: { canonical: "/one-eye-shut" } };

const jobs = [
  ["Shop windows", "The spot is the pavement across the road. People cross over to find out why it broke."],
  ["Stages", "The spot is row H. Everyone else gets the pieces, so we design those too."],
  ["Exhibitions", "The spot is a mark on the floor, and there will be a queue for it."],
  ["Streets", "The spot is a bus stop. Regulars get the picture, everyone else gets a very odd wall."],
] as const;

export default function Page() {
  return (
    <>
      <Home />
      <section className="jobs" aria-labelledby="jobs-t">
        <h2 id="jobs-t">Where we work</h2>
        <ul>{jobs.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
        <Link className="btn" href="/one-eye-shut/start">Start a picture</Link>
      </section>
    </>
  );
}
