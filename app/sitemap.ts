import type { MetadataRoute } from "next";
import { exhibitions } from "@/components/afterlight/data";
import { buildings } from "@/components/form-field/data";
import { shoes } from "@/components/outpace/data";
import { findings } from "@/components/samegray/data";
import { species } from "@/components/wild-signal/data";
import { projects } from "@/lib/projects";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority });
  return [
    page("", 1),
    ...projects.map((p) => page(`/work/${p.slug}`, 0.8)),
    ...projects.map((p) => page(p.href, 0.5)),
    page("/samegray/findings", 0.3), page("/samegray/take-part", 0.3), page("/samegray/classroom", 0.3), page("/samegray/institute", 0.3), ...findings.map((f) => page(`/samegray/findings/${f.slug}`, 0.3)),
    page("/afterlight/visit", 0.3), ...exhibitions.map((e) => page(`/afterlight/exhibitions/${e.slug}`, 0.3)),
    page("/form-field/studio", 0.3), ...buildings.map((b) => page(`/form-field/projects/${b.slug}`, 0.3)),
    page("/wild-signal/quiet", 0.3), ...species.map((s) => page(`/wild-signal/species/${s.slug}`, 0.3)),
    ...shoes.map((s) => page(`/outpace/shoes/${s.slug}`, 0.3)),
    page("/credits", 0.2),
    page("/privacy", 0.2),
    page("/terms", 0.2),
  ];
}
