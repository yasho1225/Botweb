import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority });
  return [page("", 1), page("/credits", 0.2), page("/privacy", 0.2), page("/terms", 0.2)];
}
