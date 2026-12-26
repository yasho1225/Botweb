import { team } from "@/lib/team";

/** Painted straight on the wall, because this part isn't a notice. It's who put the notices up. */
export function Team() {
  return (
    <section id="team" className="team" aria-labelledby="team-title">
      <h2 id="team-title">Put up by students.</h2>
      <div>
        <p>BotWeb is a team of student volunteers. We like building things, and we want that work to help our communities.</p>
        <p>We take a limited number of projects each semester, so every one gets real attention. You’ll meet us on the intro call before you agree to anything.</p>
        <p className="team-links"><a href="https://www.instagram.com/botweb.development/" rel="noopener">Instagram</a> <a href="https://www.linkedin.com/company/botweb/" rel="noopener">LinkedIn</a></p>
      </div>
      {team.length > 0 && <ul>{team.map((p) => <li key={p.name}><b>{p.name}</b><span>{p.role}{p.school && `, ${p.school}`}</span></li>)}</ul>}
    </section>
  );
}
