import type { MetadataRoute } from "next";
import { ways } from "@/components/crossways/data";
import { exhibitions } from "@/components/afterlight/data";
import { works } from "@/components/one-eye-shut/work";
import { buildings } from "@/components/form-field/data";
import { shoes } from "@/components/outpace/data";
import { findings } from "@/components/samegray/data";
import { watches } from "@/components/small-hours/data";
import { species } from "@/components/wild-signal/data";
import { projects } from "@/lib/projects";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority });
  return [
    page("", 1),
    ...projects.map((p) => page(`/work/${p.slug}`, 0.8)),
    ...projects.map((p) => page(p.href, 0.5)),
    page("/small-hours/your-minute", 0.3), page("/small-hours/workshop", 0.3), ...watches.map((w) => page(`/small-hours/watches/${w.slug}`, 0.3)),
    page("/crossways/report", 0.3), page("/crossways/give", 0.3), page("/crossways/about", 0.3), ...ways.map((w) => page(`/crossways/crossings/${w.slug}`, 0.3)),
    page("/one-eye-shut/studio", 0.3), page("/one-eye-shut/start", 0.3), ...works.map((w) => page(`/one-eye-shut/work/${w.slug}`, 0.3)),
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
