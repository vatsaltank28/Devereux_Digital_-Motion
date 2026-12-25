import Link from "next/link";
import { getArticle } from "@/data/insights";
import { InsightCard } from "@/components/insights/InsightCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArrowRight } from "@/components/ui/Icons";

const FEATURED = [
  { label: "AI & Automation", slug: "ai-agents-vs-traditional-automation" },
  { label: "Web & Technology", slug: "website-redesign-vs-rebuild" },
  { label: "Digital Growth", slug: "website-not-generating-leads" },
];

export function HomeInsights() {
  return (
    <section aria-labelledby="home-insights-title" className="section-tight border-t border-line">
      <div className="wrap-wide">
        <SectionLabel>Latest from Devereux</SectionLabel>
        <h2 id="home-insights-title" className="t-h2 mt-4 max-w-[22ch]">Insights for building and growing smarter.</h2>
        <p className="mt-4 text-muted">Practical ideas on AI, digital experiences and online growth.</p>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {FEATURED.map(({ label, slug }) => {
            const a = getArticle(slug);
            return a && <li key={slug} className="flex"><InsightCard article={a} label={label} className="w-full" /></li>;
          })}
        </ul>
        <p className="mt-8"><Link href="/insights" className="btn btn-secondary"><span>Explore all insights</span><ArrowRight /></Link></p>
      </div>
    </section>
  );
}
