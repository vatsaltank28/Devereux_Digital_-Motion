import Link from "next/link";
import { categoryLabel, featuredProjects, type PortfolioCategory } from "@/data/portfolio";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ProjectCard } from "@/components/work/ProjectCard";
import { WorkFilter } from "./WorkFilter";

const CATEGORIES: PortfolioCategory[] = ["web", "ecommerce", "ai", "branding", "marketing"];
const filters = [
  { id: "all", label: "All", count: featuredProjects.length },
  ...CATEGORIES.map((id) => ({ id, label: categoryLabel(id), count: featuredProjects.filter((p) => p.category === id).length })),
];

/** Selected work with a light filter. The visible count always matches the cards shown. */
export function FeaturedWork() {
  return (
    <section id="selected-work" aria-labelledby="featured-work-title" className="section-tight scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionLabel>Our work</SectionLabel>
            <h2 id="featured-work-title" className="t-h2 mt-4 max-w-[18ch]">Selected Projects</h2>
            <p className="mt-4 max-w-[38rem] text-muted">Explore a selection of our work across websites, ecommerce, AI automation, branding and digital growth.</p>
          </div>
          <Link href="/work" className="link-arrow inline-flex min-h-11 items-center">Explore all projects</Link>
        </div>
        <WorkFilter filters={filters}>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((p) => (
              <li key={p.slug} className="sw-item flex" data-cat={p.category}>
                <ProjectCard project={p} className="w-full" />
              </li>
            ))}
          </ul>
        </WorkFilter>
      </div>
    </section>
  );
}
