import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { team } from "@/lib/team";

/** Who we are. Real names appear here once people agree to be listed. */
export function Team() {
  return (
    <section id="team" className="team" aria-labelledby="team-title">
      <h2 id="team-title" className="big">Built by students who want to be useful.</h2>
      <div className="team-words">
        <p className="lede">We’re student volunteers. We like building things, and we want that work to help our communities.</p>
        <p className="lede">We take a limited number of projects each semester, so every one gets real attention. You’ll meet us on the intro call before you agree to anything.</p>
        {team.length > 0 && <ul>{team.map((p) => <li key={p.name}><b>{p.name}</b><span>{p.role}{p.school && `, ${p.school}`}</span></li>)}</ul>}
        <p className="team-links"><a className="btn" href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>Email us</a> <a className="btn" href="https://www.instagram.com/botweb.development/" rel="noopener">Instagram</a> <a className="btn" href="https://www.linkedin.com/company/botweb/" rel="noopener">LinkedIn</a></p>
      </div>
    </section>
  );
}
