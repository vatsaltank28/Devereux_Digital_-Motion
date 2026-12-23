import Link from "next/link";
import { AI_HUB, aiSolutions, solutionFrom, solutionHref } from "@/data/aiSolutions";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { AiGlyph } from "@/components/services/ai/AiGlyph";
import { ArrowRight } from "@/components/ui/Icons";

/** Homepage AI section: the six solutions, each with its own page and starting price. */
export function FeaturedAi() {
  return (
    <section id="ai-solutions" aria-labelledby="home-ai-title" className="section-tight scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <SectionLabel>AI Agents &amp; Business Automation</SectionLabel>
            <h2 id="home-ai-title" className="t-h2 mt-4 max-w-[20ch]">Put the repetitive work on autopilot.</h2>
            <p className="mt-4 max-w-[38rem] text-muted">Six AI solutions that answer customers, follow up leads and connect the tools you already use.</p>
          </div>
          <Link href={AI_HUB} className="btn btn-primary max-sm:w-full"><span>Explore AI Agents &amp; Business Automation</span><ArrowRight /></Link>
        </div>
        <ul className="home-ai mt-8">
          {aiSolutions.map((s) => (
            <li key={s.slug} className="flex">
              <Link href={solutionHref(s.slug)} className="home-ai-card">
                <span className="home-ai-icon"><AiGlyph name={s.icon} /></span>
                <h3 className="mt-5 font-display text-[1.15rem] font-semibold">{s.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{s.menu}</p>
                <span className="mt-auto pt-5 text-sm font-semibold text-subtle">{solutionFrom(s)}</span>
                <span className="mt-3 flex items-center justify-between gap-3 font-semibold text-accent-bright">
                  {s.cta}
                  <ArrowRight size={18} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
