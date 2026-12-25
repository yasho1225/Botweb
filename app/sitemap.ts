import type { MetadataRoute } from "next";
import { exhibitions } from "@/components/afterlight/data";
import { projects } from "@/lib/projects";
import { beans } from "@/components/pocketful/data";
import { pieces } from "@/components/morrow-fen/data";
import { posters } from "@/components/ditto/data";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority });
  return [
    page("", 1),
    ...projects.map((p) => page(p.href, 0.6)),
    ...beans.map((b) => page(`/pocketful/${b.slug}`, 0.3)), ...pieces.map((p) => page(`/morrow-fen/${p.slug}`, 0.3)), ...posters.map((p) => page(`/ditto-ditto/${p.slug}`, 0.3)),
    page("/ditto-ditto/press", 0.3), page("/long-cold/how-we-know", 0.3),
    page("/afterlight", 0.5), page("/afterlight/visit", 0.3), ...exhibitions.map((e) => page(`/afterlight/exhibitions/${e.slug}`, 0.3)),
    page("/credits", 0.2), page("/privacy", 0.2), page("/terms", 0.2),
  ];
}
