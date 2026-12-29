"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { activeCategories, demoProjects, realProjects, spotlightProjects, type PortfolioCategory } from "@/data/portfolio";

// Marketing demonstration projects sit in "Marketing & Advertising" (listed first there) and at the end of All.
const portfolio = [...realProjects, ...demoProjects];
const marketingFirst = [...demoProjects, ...realProjects];
import { track } from "@/lib/analytics";
import { ProjectCard } from "./ProjectCard";

type Filter = PortfolioCategory | "all";

const tabs: { id: Filter; label: string; count: number }[] = [
  { id: "all", label: "All Projects", count: portfolio.length },
  ...activeCategories.map((c) => ({ id: c.id, label: c.label, count: portfolio.filter((p) => p.category === c.id).length })),
];
const isFilter = (v: string | null): v is Filter => !!v && tabs.some((t) => t.id === v);

/** Pure grid + filter tabs. */
export function WorkGridView({ filter, onSelect }: { filter: Filter; onSelect?: (f: Filter) => void }) {
  const list = useMemo(() => (filter === "all" ? portfolio : (filter === "marketing" ? marketingFirst : portfolio).filter((p) => p.category === filter)), [filter]);
  return (
    <>
      <div role="toolbar" aria-label="Filter projects by category" className="work-filters">
        {tabs.map((t) => (
          <button key={t.id} type="button" aria-pressed={filter === t.id} onClick={() => onSelect?.(t.id)} className="work-filter">
            {t.label} <span className="work-filter-count">{t.count}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {`Showing ${list.length} ${list.length === 1 ? "project" : "projects"}`}
      </p>
      {filter === "all" && (
        <section aria-labelledby="spotlight-title" className="mt-8">
          <h2 id="spotlight-title" className="t-h3">Featured projects</h2>
          <p className="mt-2 text-muted">One strong example from each area of our work.</p>
          <ul className="work-spotlight mt-6">
            {spotlightProjects.map((p, i) => (
              <li key={p.slug} className="flex"><ProjectCard project={p} className="w-full" priority={i < 2} /></li>
            ))}
          </ul>
          <h2 className="t-h3 mt-14">All projects</h2>
        </section>
      )}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {list.map((p, i) => (
          <li key={p.slug} className="work-grid-item flex" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
            <ProjectCard project={p} className="w-full" priority={filter !== "all" && i < 3} headingLevel={filter === "all" ? 3 : 2} />
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Filterable portfolio grid. The active filter lives in the URL (`/work?category=ecommerce`), so the
 * Work menu in the header can deep link to a category and the choice survives refresh and sharing.
 */
export function WorkGrid() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const raw = params.get("category");
  const filter: Filter = isFilter(raw) ? raw : "all";
  return (
    <WorkGridView
      filter={filter}
      onSelect={(f) => {
        track("portfolio_filter", { category: f });
        router.replace(f === "all" ? pathname : `${pathname}?category=${f}`, { scroll: false });
      }}
    />
  );
}
