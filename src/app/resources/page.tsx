import type { Metadata } from "next";
import Link from "next/link";
import { articlesOf } from "@/data/insights";
import { homeFaqs } from "@/data/faqs";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { FinalCTA } from "@/components/home/FinalCTA";
import { InsightCard } from "@/components/insights/InsightCard";
import { FAQAccordion } from "@/components/services/FAQAccordion";
import { ArrowRight } from "@/components/ui/Icons";

export const metadata: Metadata = buildMetadata({
  title: "Resources: Insights, Guides & FAQs",
  description: "Insights, step by step guides and answers to common questions about websites, ecommerce, AI automation and growing a business online.",
  path: "/resources",
});

const sections = [
  { kind: "insights", title: "Insights", text: "Practical ideas to help you understand a problem and decide.", all: "Explore all insights" },
  { kind: "guides", title: "Guides", text: "How to plan and build it, step by step.", all: "Explore all guides" },
] as const;

export default function ResourcesPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Resources", path: "/resources" }])} />
      <PageHero label="Resources" title="Useful answers, in one place." description="Insights, guides and FAQs to help you make your next move." trail={[{ name: "Home", href: "/" }, { name: "Resources" }]} />
      {sections.map((s) => (
        <section key={s.kind} aria-labelledby={`${s.kind}-title`} className="section-tight border-t border-line">
          <div className="wrap-wide">
            <h2 id={`${s.kind}-title`} className="t-h2">{s.title}</h2>
            <p className="mt-3 text-muted">{s.text}</p>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {articlesOf(s.kind).filter((a, i, all) => all.findIndex((x) => x.category === a.category) === i).slice(0, 3).map((a) => <li key={a.slug} className="flex"><InsightCard article={a} className="w-full" /></li>)}
            </ul>
            <p className="mt-8"><Link href={`/${s.kind}`} className="btn btn-secondary"><span>{s.all}</span><ArrowRight /></Link></p>
          </div>
        </section>
      ))}
      <section aria-labelledby="faqs-title" className="section-tight border-t border-line">
        <div className="wrap-wide">
          <h2 id="faqs-title" className="t-h2">FAQs</h2>
          <p className="mt-3 text-muted">Clear answers before we get started.</p>
          <div className="mt-8 max-w-[56rem]"><FAQAccordion faqs={homeFaqs.slice(0, 4)} /></div>
          <p className="mt-8"><Link href="/faq" className="btn btn-secondary"><span>View all FAQs</span><ArrowRight /></Link></p>
        </div>
      </section>
      <FinalCTA location="resources-final-cta" />
    </>
  );
}
