import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { team } from "@/lib/team";
import { Scene, Shot } from "./scene";

/** The table we work at: a flyer, the sketch it became, and the finished website. Real names appear here once people agree to be listed. */
export function Team() {
  return (
    <section id="team" className="team" data-tone="dark" aria-labelledby="team-title">
      <div className="pin">
        <Scene><Shot name="team" tallSizes="100vw" /></Scene>
        <div className="team-words">
          <h2 id="team-title">Built by students who want to be useful.</h2>
          <p>We’re student volunteers. We like building things, and we want that work to help our communities.</p>
          <p>We take a limited number of projects each semester, so every one gets real attention. You’ll meet us on the intro call before you agree to anything.</p>
          {team.length > 0 && <ul>{team.map((p) => <li key={p.name}><b>{p.name}</b><span>{p.role}{p.school && `, ${p.school}`}</span></li>)}</ul>}
          <p className="team-links"><a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>Email us</a> <a href="https://www.instagram.com/botweb.development/" rel="noopener">Instagram</a> <a href="https://www.linkedin.com/company/botweb/" rel="noopener">LinkedIn</a></p>
        </div>
      </div>
    </section>
  );
}
