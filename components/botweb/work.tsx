import { projects } from "@/lib/projects";

/** Four whole screens. Each one slides over the last, like posters pasted on the same wall. */
export function Work() {
  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <div className="work-say" data-tone="dark">
        <h2 id="work-title">We’re new, so we made up four clients.</h2>
        <p>These groups and businesses aren’t real. The websites are. Go in and click around.</p>
      </div>
      <ul>
        {projects.map((p) => (
          <li key={p.slug} style={{ "--wall": p.wall, "--ink": p.ink } as React.CSSProperties} data-tone="none">
            <a href={p.href}>
              <picture>
                <source media="(max-aspect-ratio: 85/100)" srcSet={`/work/${p.slug}-phone.webp`} width={780} height={1688} />
                <img src={`/work/${p.slug}.webp`} alt={p.alt} width={1440} height={756} loading="lazy" />
              </picture>
              <span className="work-cap">
                <strong>{p.name}</strong>
                <span>{p.kind}, a made-up client. {p.line}</span>
                <b>Open the site</b>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
