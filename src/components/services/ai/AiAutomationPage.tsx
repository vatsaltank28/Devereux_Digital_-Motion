import Image from "next/image";
import Link from "next/link";
import type { Service } from "@/data/types";
import { getAdjacentServices } from "@/data/services";
import { serviceWork } from "@/data/media";
import { getPricing } from "@/data/pricing";
import {
  aiHero, aiPillars, aiCapabilities, aiProcess, aiIndustries, aiWhy, aiSafeguards, aiFaqs,
} from "@/data/aiAutomation";
import { trustpilotReviews } from "@/data/trustpilotReviews";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { BookAuditLink } from "@/components/ui/BookAuditLink";
import { ArrowRight } from "@/components/ui/Icons";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Stars, ReviewWall } from "@/components/services/ReviewWall";
import { getReviews } from "@/data/reviews";
import { ToolMark } from "@/components/services/ToolLogos";
import { toolsForService } from "@/data/tools";
import { getSolution, solutionHref } from "@/data/aiSolutions";
import { AiPricingGuide } from "./AiPricingGuide";
import { ServicePricing } from "@/components/services/ServicePricing";
import { FAQAccordion } from "@/components/services/FAQAccordion";
import { TrustpilotLink, TrustpilotStar } from "@/components/trustpilot/TrustpilotLink";
import { SolutionCards } from "@/components/solutions/SolutionPage";
import { UseCaseInfographics } from "@/components/solutions/UseCaseInfographics";
import { AiGlyph } from "./AiGlyph";
import { AiHeroVisual } from "./AiHeroVisual";
import "@/styles/ai-automation.css";
import "@/styles/solutions.css";

const SLUG = "ai-business-solutions";

const TOOL_NOTES: Record<string, string> = {
  OpenAI: "Language models that understand and write replies",
  Claude: "Language models for long documents and careful answers",
  Gemini: "Language models that fit Google based teams",
  Make: "Visual workflows between your apps",
  n8n: "Flexible workflows with more control over data",
  Zapier: "Quick connections between thousands of apps",
};

function SectionHead({ id, label, title, text, center }: { id: string; label: string; title: string; text?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-[44rem] text-center" : "max-w-[44rem]"}>
      <SectionLabel>{label}</SectionLabel>
      <SplitHeading id={id} className={`t-h2 mt-5 ${center ? "mx-auto" : ""}`}>
        {title}
      </SplitHeading>
      {text && <p className="ai-sub mt-4">{text}</p>}
    </div>
  );
}

/** Dedicated AI Automation page. Other services keep ServicePageTemplate; nothing here is shared with them. */
export function AiAutomationPage({ service }: { service: Service }) {
  const price = getPricing(SLUG);
  const crm = serviceWork[SLUG]?.find((m) => m.src.endsWith("04.jpg"));
  const aiReview = trustpilotReviews.find((r) => /automat/i.test(r.title));
  const { prev, next } = getAdjacentServices(SLUG);

  return (
    <div className="ai-page">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.title, path: `/services/${SLUG}` },
        ])}
      />
      <JsonLd data={serviceJsonLd({ title: "AI Automation Services", description: service.seoDescription, slug: SLUG })} />

      {/* 1. Hero */}
      <header className="relative isolate overflow-hidden pb-14 pt-[calc(var(--header-h)+1.5rem)] sm:pb-20 sm:pt-[calc(var(--header-h)+4rem)] lg:pb-24">
        <div className="hero-atmosphere absolute inset-0 -z-10 opacity-80" aria-hidden="true" />
        <div className="wrap-wide grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="lg:col-span-6">
            <div className="mb-5 md:mb-8">
              <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Services", href: "/services" }, { name: service.shortTitle }]} />
            </div>
            <SectionLabel>{aiHero.eyebrow}</SectionLabel>
            <SplitHeading as="h1" trigger="load" delay={0.05} className="t-h1 mt-6 max-w-[13ch]">
              {aiHero.title}
            </SplitHeading>
            <p className="hero-rise t-lead mt-6" style={{ animationDelay: "0.4s" }}>{aiHero.description}</p>
            <p className="hero-rise t-body mt-4" style={{ animationDelay: "0.5s" }}>{aiHero.note}</p>
            <div className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ animationDelay: "0.6s" }}>
              <BookAuditLink className="btn btn-primary max-sm:w-full" location="ai-hero">
                Book an AI Automation Audit
              </BookAuditLink>
              <a href="#ai-services" className="btn btn-secondary max-sm:w-full">Explore our services</a>
            </div>
          </div>
          <div className="hero-scene-in lg:col-span-6">
            <AiHeroVisual />
          </div>
        </div>
      </header>

      <section aria-labelledby="ai-solutions-title" className="ai-section border-t border-line">
        <div className="wrap-wide">
          <SectionHead id="ai-solutions-title" label="AI Solutions" title="Pick what you want to fix first." />
          <SolutionCards />
        </div>
      </section>

      {/* 2. Three core services */}
      <section id="ai-services" aria-labelledby="ai-services-title" className="ai-section border-t border-line">
        <div className="wrap-wide">
          <SectionHead id="ai-services-title" label="What we build" title="Three ways we put AI to work." text="Each area covers a family of systems. We combine them when a workflow needs more than one." />
          <ul className="ai-pillars mt-10 md:mt-14">
            {aiPillars.map((p, i) => (
              <li key={p.id} id={p.id} className="flex">
                <Reveal delay={i * 0.06} className="flex w-full">
                  <article className="ai-pillar" aria-labelledby={`${p.id}-title`}>
                    <div className="flex items-center justify-between">
                      <span className="ai-icon ai-icon-lg"><AiGlyph name={p.icon} size={24} /></span>
                      <span className="ai-num">{p.number}</span>
                    </div>
                    <h3 id={`${p.id}-title`} className="t-h4 mt-6">{p.title}</h3>
                    <p className="mt-3 text-muted">{p.description}</p>
                    <ul className="ai-ticks mt-5">
                      {p.capabilities.slice(0, 4).map((c) => <li key={c}>{c}</li>)}
                    </ul>
                    <div className="ai-pillar-links">
                      {p.solutions.map((slug) => <Link key={slug} href={solutionHref(slug)}>{getSolution(slug)!.title}<ArrowRight size={16} className="shrink-0" /></Link>)}
                    </div>
                    <details className="ai-more mt-auto">
                      <summary>
                        <span className="ai-more-open">Explore all {p.capabilities.length} capabilities</span>
                        <span className="ai-more-close">Show less</span>
                        <ArrowRight size={16} className="ai-more-arrow" />
                      </summary>
                      <ul className="ai-ticks mt-4">
                        {p.capabilities.slice(4).map((c) => <li key={c}>{c}</li>)}
                      </ul>
                      <dl className="ai-meta mt-5">
                        <div><dt>Business value</dt><dd>{p.value}</dd></div>
                        <div><dt>Suitable for</dt><dd>{p.suitableFor}</dd></div>
                      </dl>
                    </details>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Capabilities */}
      <section aria-labelledby="ai-cap-title" className="ai-section ai-tint border-t border-line">
        <div className="wrap-wide">
          <SectionHead
            id="ai-cap-title"
            label="Where it helps"
            title="What changes for your team"
            text="The difference people notice day to day, whichever systems sit behind it."
          />
          <ul className="ai-caps mt-10">
            {aiCapabilities.map((c) => (
              <li key={c.title} className="ai-cap">
                <span className="ai-icon"><AiGlyph name={c.icon} /></span>
                <h3 className="mt-4 font-display text-[1.05rem] font-semibold">{c.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-12">
            <h3 className="t-h4">Platforms we work with</h3>
            <div className="mt-5"><ul className="tech-grid">
              {toolsForService(SLUG).map((t) => (
                <li key={t.name} className="tech-tile">
                  <span className="tech-mark"><ToolMark tool={t} size={22} /></span>
                  <span className="min-w-0"><span className="block font-display font-semibold">{t.name}</span><span className="block text-sm text-muted">{TOOL_NOTES[t.name]}</span></span>
                </li>
              ))}
            </ul></div>
            <p className="mt-5 text-xs text-subtle">Product names and logos belong to their owners and do not imply a partnership or endorsement.</p>
          </div>
        </div>
      </section>

      {/* 4. Use cases */}
      <section aria-labelledby="ai-cases-title" className="ai-section border-t border-line">
        <div className="wrap-wide">
          <SectionHead
            id="ai-cases-title"
            label="Use cases"
            title="AI automation in action"
            text="Watch each task go from the old way to the automated way. Illustrative examples, not client deployments."
          />
          <UseCaseInfographics />
        </div>
      </section>

      {/* 5. Process */}
      <section aria-labelledby="ai-process-title" className="ai-section ai-tint border-t border-line">
        <div className="wrap-wide">
          <SectionHead
            id="ai-process-title"
            label="How we work"
            title="How we bring automation to life"
            text="Every business operates differently. We follow a structured process so the solution fits your requirements and existing systems."
          />
          <ol className="ai-steps mt-12">
            {aiProcess.map((s, i) => (
              <li key={s.title} className="ai-step">
                <span className="ai-step-dot"><AiGlyph name={s.icon} size={20} /></span>
                <p className="ai-num mt-5">Step {String(i + 1).padStart(2, "0")}</p>
                <h3 className="t-h4 mt-1">{s.title}</h3>
                <p className="mt-2 text-muted">{s.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. Industries */}
      <section aria-labelledby="ai-ind-title" className="ai-section border-t border-line">
        <div className="wrap-wide grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead
              id="ai-ind-title"
              label="Industries"
              title="Automation built for different businesses"
              text="Each implementation is custom, adapted to how that business operates. These are typical starting points, not prebuilt products."
            />
          </div>
          <ul className="ai-inds lg:col-span-8">
            {aiIndustries.map((d) => (
              <li key={d.title} className="ai-ind">
                <h3 className="font-display text-[1.05rem] font-semibold">{d.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. Why us */}
      <section aria-labelledby="ai-why-title" className="ai-section ai-tint border-t border-line">
        <div className="wrap-wide">
          <SectionHead id="ai-why-title" label="Why Devereux" title="Why build your automation with us?" />
          <ul className="ai-why mt-10">
            {aiWhy.map((w) => (
              <li key={w.title} className="ai-why-item">
                <span className="ai-icon"><AiGlyph name={w.icon} /></span>
                <div>
                  <h3 className="font-display text-[1.05rem] font-semibold">{w.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{w.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="ai-safe mt-10">
            <h3 className="t-h4">How we handle your systems</h3>
            <ul className="ai-ticks mt-4 md:columns-2 md:gap-10">
              {aiSafeguards.map((s) => <li key={s} className="break-inside-avoid">{s}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* 8. Proof */}
      <section id="ai-proof" aria-labelledby="ai-proof-title" className="ai-section border-t border-line">
        <div className="wrap-wide">
          <SectionHead id="ai-proof-title" label="Proof" title="See what intelligent systems can do" text="Real work and real feedback first. Anything shown as a demonstration is labelled as one." />
          <div className="ai-proof mt-10">
            {crm && (
              <Link href="/work/custom-crm-dashboard" className="ai-proof-card ai-proof-work group">
                <div className="ai-proof-media">
                  <Image src={crm.src} alt={crm.alt} width={crm.width} height={crm.height} sizes="(max-width: 1024px) 92vw, 45vw" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none" />
                </div>
                <div className="p-5 md:p-6">
                  <span className="ai-tag ai-tag-real">Client project</span>
                  <h3 className="t-h4 mt-3">Custom CRM dashboard</h3>
                  <p className="mt-2 text-sm text-muted">A customer record dashboard for a construction business, bringing estimates, change orders, invoices and documents into one view.</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent-bright">View project <ArrowRight size={16} /></span>
                </div>
              </Link>
            )}
            <div className="grid gap-4">
              {aiReview && (
                <figure className="ai-proof-card p-5 md:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <Stars size={18} />
                    <span className="ai-tag ai-tag-real">Client review</span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold leading-snug">{aiReview.title}</h3>
                  <blockquote className="mt-2 text-[0.98rem] leading-relaxed">“{aiReview.text}”</blockquote>
                  <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <span className="font-semibold">{aiReview.name}, {aiReview.country}</span>
                    <TrustpilotLink href={aiReview.url} className="tp-source"><TrustpilotStar size={14} />Review on Trustpilot</TrustpilotLink>
                  </figcaption>
                </figure>
              )}
              <figure className="ai-proof-card p-5 md:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold">Lead capture workflow</h3>
                  <span className="ai-tag">Demonstration</span>
                </div>
                <ol className="ai-flow mt-4" aria-label="Demonstration workflow">
                  {["Customer enquiry", "Automation captures data", "Lead qualification", "CRM updated", "Team notified"].map((s) => <li key={s}>{s}</li>)}
                </ol>
                <figcaption className="mt-3 text-xs text-subtle">Example workflow, for illustration.</figcaption>
              </figure>
            </div>
          </div>
          <p className="mt-6 text-sm text-muted">
            We also design and build websites for AI products.{" "}
            <Link href="/work?category=ai" className="font-semibold text-accent-bright underline-offset-4 hover:underline">See all AI related work</Link>
          </p>
        </div>
      </section>

      {/* Existing service testimonials (kept from the previous page) */}
      <ReviewWall reviews={getReviews(SLUG)} serviceTitle={service.shortTitle} />

      {/* Pricing (kept from the previous page) */}
      <AiPricingGuide />
      {price && <ServicePricing pricing={price} slug={SLUG} serviceTitle={service.shortTitle} />}

      {/* 9. FAQ */}
      <section id="faqs" aria-labelledby="ai-faq-title" className="ai-section border-t border-line">
        <div className="wrap-wide grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead id="ai-faq-title" label="FAQs" title="Frequently asked questions" />
          </div>
          <div className="lg:col-span-8">
            <FAQAccordion faqs={aiFaqs} />
          </div>
        </div>
      </section>

      {/* 10. Final CTA */}
      <section aria-labelledby="ai-cta-title" className="ai-cta-wrap">
        <div className="wrap-wide">
          <div className="ai-cta">
            <SplitHeading id="ai-cta-title" className="t-h2 mx-auto max-w-[16ch]">Let’s build a smarter way to work.</SplitHeading>
            <p className="ai-sub mx-auto mt-5 max-w-[38rem]">
              Discover how intelligent automation can simplify your operations, improve customer experiences and free your team to focus on what matters.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <BookAuditLink className="btn btn-primary max-sm:w-full" location="ai-final-cta">
                Book your free AI automation audit
              </BookAuditLink>
              <Link href={`/contact?service=${SLUG}`} className="btn btn-secondary max-sm:w-full">Send an enquiry</Link>
            </div>
            <p className="mx-auto mt-6 max-w-[34rem] text-sm text-muted">
              We’ll explore your current workflows, identify opportunities for automation and help you understand where AI can make a meaningful difference. No obligation.
            </p>
          </div>
        </div>
      </section>

      <nav aria-label="Other services" className="border-t border-line">
        <div className="wrap-wide grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {[
            { dir: "Previous service", s: prev },
            { dir: "Next service", s: next },
          ].map(({ dir, s }, i) => (
            <Link key={dir} href={`/services/${s.slug}`} className="arrow-host group flex items-center justify-between gap-6 py-8 transition-colors hover:text-accent-bright sm:px-8 sm:first:pl-0 sm:last:pr-0">
              <span>
                <span className="t-caption block">{dir}</span>
                <span className="t-h4 mt-1 block">{s.title}</span>
              </span>
              <ArrowRight className={i === 0 ? "rotate-180" : undefined} />
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
