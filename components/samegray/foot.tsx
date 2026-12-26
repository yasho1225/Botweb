import Link from "next/link";

/** The last demonstration: one flat gray bar on a ground that runs from black to white. */
export function Foot() {
  return (
    <footer className="foot">
      <div className="ramp"><div className="bar" /></div>
      <div className="foot-say">
        <p className="chart">That bar is one gray from end to end. So is the square in the corner, on every page you have seen.</p>
        <nav aria-label="Footer">
          <Link href="/samegray/findings">Findings</Link>
          <Link href="/samegray/take-part">Take part</Link>
          <Link href="/samegray/classroom">Classroom</Link>
          <Link href="/samegray/institute">Institute</Link>
        </nav>
        <p className="small">Samegray is a concept project by <a target="_top" href="/work/samegray">BotWeb</a>, a student group that builds websites for nonprofits and clubs. There is no such institute. The effects are real, and so are the papers cited beside them, but their authors have nothing to do with this site.</p>
      </div>
    </footer>
  );
}
