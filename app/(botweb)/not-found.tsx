import Link from "next/link";

export default function NotFound() {
  return (
    <section className="sheet-pad paper-blue lost">
      <h1 className="big">Someone already took this one.</h1>
      <p className="lede">There is no page at this address. It may have moved, or the link may have a typo.</p>
      <Link className="btn" href="/">Back to BotWeb</Link>
    </section>
  );
}
