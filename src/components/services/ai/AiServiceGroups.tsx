import Link from "next/link";
import { aiPillars } from "@/data/aiAutomation";
import { ctaExplores, getSolution, solutionEnquiry, solutionFrom, solutionHref } from "@/data/aiSolutions";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { ArrowRight } from "@/components/ui/Icons";
import { SolutionDemo } from "@/components/solutions/SolutionDemo";
import { AiGlyph } from "./AiGlyph";

/** Every AI service in three groups. Each one keeps its own demo, price, enquiry link and detail page. */
export function AiServiceGroups() {
  return (
    <div id="ai-services" className="scroll-mt-[var(--header-h)]">
      {aiPillars.map((g, gi) => (
        <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className={`ai-section scroll-mt-[var(--header-h)] border-t border-line ${gi % 2 ? "ai-tint" : ""}`}>
          <div className="wrap-wide">
            <div className="max-w-[44rem]">
              <SectionLabel>{`Group ${gi + 1} of ${aiPillars.length}`}</SectionLabel>
              <SplitHeading id={`${g.id}-title`} className="t-h2 mt-5">{g.title}</SplitHeading>
              <p className="ai-sub mt-4">{g.description}</p>
            </div>

            <ul className="ai-svcs mt-10 md:mt-12">
              {g.solutions.map((slug) => {
                const s = getSolution(slug)!;
                return (
                  <li key={slug} id={slug} className="ai-svc">
                    <div className="min-w-0">
                      <span className="ai-icon ai-icon-lg"><AiGlyph name={s.icon} size={24} /></span>
                      <h3 className="t-h3 mt-5">{s.title}</h3>
                      <p className="mt-3 text-muted">{s.description}</p>
                      <p className="mt-4"><strong className="font-semibold">The problem it solves: </strong><span className="text-muted">{s.problem}</span></p>
                      <ul className="ai-ticks ai-svc-ticks mt-5">
                        {s.included.map((x) => <li key={x.title}>{x.title}</li>)}
                      </ul>
                      <p className="mt-6 font-display text-lg font-semibold">
                        {solutionFrom(s)}
                        {s.pricing.kind === "monthly" && <span className="text-sm font-medium text-muted"> plus ${s.pricing.setup} one time setup</span>}
                      </p>
                      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        <Link href={ctaExplores(s) ? solutionHref(slug) : solutionEnquiry(s.title)} className="btn btn-primary max-sm:w-full" aria-label={`${s.cta}: ${s.title}`}>{s.cta}</Link>
                        {ctaExplores(s) ? (
                          <Link href={solutionEnquiry(s.title)} className="btn btn-secondary max-sm:w-full" aria-label={`Enquire about this: ${s.title}`}>Enquire about this</Link>
                        ) : (
                          <Link href={solutionHref(slug)} className="btn btn-secondary max-sm:w-full" aria-label={`Full details and pricing: ${s.title}`}>Full details and pricing</Link>
                        )}
                      </div>
                    </div>
                    <div className="min-w-0"><SolutionDemo slug={slug} /></div>
                  </li>
                );
              })}
            </ul>

            <details className="ai-more">
              <summary>
                <span className="ai-more-open">See all {g.capabilities.length} {g.title} capabilities</span>
                <span className="ai-more-close">Show less</span>
                <ArrowRight size={16} className="ai-more-arrow" />
              </summary>
              <ul className="ai-ticks mt-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.capabilities.map((c) => <li key={c}>{c}</li>)}
              </ul>
              <dl className="ai-meta mt-5 md:grid-cols-2">
                <div><dt>Business value</dt><dd>{g.value}</dd></div>
                <div><dt>Suitable for</dt><dd>{g.suitableFor}</dd></div>
              </dl>
            </details>
          </div>
        </section>
      ))}
    </div>
  );
}
