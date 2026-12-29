import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { publishedServices } from "@/data/services";
import { aiSolutions, solutionHref } from "@/data/aiSolutions";
import { groupHref, positioning } from "@/data/positioning";
import { portfolio } from "@/data/portfolio";
import { articles } from "@/data/insights";

/** Indexable routes only. Careers and Partners are coming-soon pages (noindex), so they are not listed. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entry = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${site.url}${path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority,
  });
  return [
    entry("/", 1),
    entry("/services", 0.9),
    ...positioning.map((g) => entry(groupHref(g.id), 0.8)),
    ...publishedServices.map((s) => entry(`/services/${s.slug}`, 0.8)),
    ...aiSolutions.map((s) => entry(solutionHref(s.slug), 0.8)),
    entry("/marketing-studio", 0.8),
    entry("/work", 0.8),
    ...portfolio.filter((p) => !p.demo || p.demo.resultsConfirmed).map((p) => entry(`/work/${p.slug}`, 0.6)),
    entry("/resources", 0.7),
    entry("/insights", 0.8),
    entry("/guides", 0.8),
    ...articles.map((a) => entry(`/insights/${a.slug}`, 0.6)),
    entry("/about", 0.7),
    entry("/reviews", 0.6),
    entry("/faq", 0.6),
    entry("/contact", 0.9),
    entry("/privacy", 0.3),
    entry("/terms", 0.3),
  ];
}
