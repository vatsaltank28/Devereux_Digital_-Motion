import Link from "next/link";
import { getArticle, kindOf, readMinutes } from "@/data/insights";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArrowRight } from "@/components/ui/Icons";

const FEATURED = ["build-professional-website-paying-customers", "ai-receptionist-enquiries-bookings", "website-redesign-vs-rebuild"];

/** Knowledge hub: heading and browse button, then stacked text cards. No cover images here, at the client's request. */
export function HomeInsights() {
  return (
    <section aria-labelledby="home-insights-title" className="section-tight border-t border-line">
      <div className="wrap-wide grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <SectionLabel>Knowledge hub</SectionLabel>
          <h2 id="home-insights-title" className="t-h2 mt-4 max-w-[12ch]">Guides that help you decide</h2>
          <p className="mt-6"><Link href="/resources" className="btn btn-secondary"><span>Browse all guides &amp; articles</span><ArrowRight /></Link></p>
        </div>
        <ul className="grid gap-4 lg:col-span-7">
          {FEATURED.map((slug) => {
            const a = getArticle(slug);
            return a && (
              <li key={slug}>
                <article className="hub-card group">
                  <p className="hub-tag">{kindOf(a) === "guides" ? "Guide" : "Article"}</p>
                  <h3 className="mt-3 font-display text-lg font-semibold leading-snug tracking-[-0.01em] sm:text-xl">
                    <Link href={`/insights/${a.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{a.title}</Link>
                  </h3>
                  <p className="mt-3 text-sm font-semibold text-accent-bright">{readMinutes(a)} min read <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">→</span></p>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
