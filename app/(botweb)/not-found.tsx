import Link from "next/link";

export default function NotFound() {
  return (
    <section className="sheet-pad paper-blue lost">
      <h1 className="big">This page isn’t here.</h1>
      <p className="lede">It may have moved, or the link may have a typo.</p>
      <Link className="btn" href="/">Back to BotWeb</Link>
    </section>
  );
}
