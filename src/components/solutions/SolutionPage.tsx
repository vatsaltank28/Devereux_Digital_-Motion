import Link from "next/link";
import { AI_HUB, aiSolutions, solutionHref, type AiSolution } from "@/data/aiSolutions";
import { getReviews } from "@/data/reviews";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { AI_NAV_LABEL } from "@/lib/site";
import { cn } from "@/lib/cn";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { BookAuditLink } from "@/components/ui/BookAuditLink";
import { ArrowRight, CheckIcon } from "@/components/ui/Icons";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { FAQAccordion } from "@/components/services/FAQAccordion";
import { ReviewWall } from "@/components/services/ReviewWall";
import { AiGlyph } from "@/components/services/ai/AiGlyph";
import { SolutionDemo } from "./SolutionDemo";
import { SolutionCalculator } from "./SolutionCalculator";
import "@/styles/ai-automation.css";
import "@/styles/solutions.css";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const contact = (pkg: string) => `/contact?${new URLSearchParams({ service: "ai-business-solutions", package: pkg })}`;

function Head({ id, label, title, text }: { id: string; label: string; title: string; text?: string }) {
  return (
    <div className="max-w-[44rem]">
      <SectionLabel>{label}</SectionLabel>
      <SplitHeading id={id} className="t-h2 mt-5">{title}</SplitHeading>
      {text && <p className="ai-sub mt-4">{text}</p>}
    </div>
  );
}

function Features({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-2.5 text-[0.95rem]">
      {items.map((f) => <li key={f} className="flex gap-2.5"><CheckIcon size={16} className="price-check mt-[0.2rem] shrink-0" /><span>{f}</span></li>)}
    </ul>
  );
}

function Pricing({ s }: { s: AiSolution }) {
  const p = s.pricing;
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="ai-section scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <Head id="pricing-title" label="Pricing" title={p.kind === "monthly" ? "Choose your plan" : "One build, one clear quote"} text={p.kind === "monthly" ? `Monthly plans plus a one time ${usd(p.setup)} setup fee. All prices in USD.` : "A starting price in USD. Your exact quote is fixed before work begins."} />
        {p.kind === "monthly" ? (
          <ul className="sp-plans mt-10">
            {p.plans.map((x) => (
              <li key={x.name} className={cn("sp-plan", x.popular && "is-top")}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="t-h4">{x.name}</h3>
                  {x.popular && <span className="sp-badge">Recommended</span>}
                </div>
                <p className="sp-price">{usd(x.price)}<span>/month</span></p>
                <p className="mb-5 mt-2 text-sm text-muted">{x.bestFor}</p>
                <Features items={x.features} />
                <Link href={contact(`${s.title}: ${x.name} (${usd(x.price)}/month + ${usd(p.setup)} setup)`)} className={cn("btn mt-auto w-full", x.popular ? "btn-primary" : "btn-secondary")}>Choose {x.name}</Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="sp-build mt-10">
            <div>
              <p className="price-kicker">Starting at</p>
              <p className="sp-price">{usd(p.from)}</p>
              <p className="mt-2 text-muted">One off build · typically {s.timeline}</p>
              <Link href={contact(`${s.title} (from ${usd(p.from)})`)} className="btn btn-primary mt-7 max-sm:w-full">Get a fixed quote</Link>
            </div>
            <div>
              <h3 className="mb-4 font-display font-semibold">Included</h3>
              <Features items={p.includes} />
            </div>
            <div>
              <h3 className="mb-4 font-display font-semibold">What changes the price</h3>
              <ul className="flex flex-wrap gap-2">{p.factors.map((f) => <li key={f} className="sp-factor">{f}</li>)}</ul>
              <Link href={`${AI_HUB}#pricing`} className="sc-link mt-5">See monthly support <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        )}
        {s.planDetails && (
          <div className="mt-12">
            <h3 className="t-h4">How the plans work</h3>
            <dl className="ai-terms mt-5">
              {s.planDetails.map((x) => <div key={x.title}><dt>{x.title}</dt><dd>{x.text}</dd></div>)}
            </dl>
          </div>
        )}
        <p className="price-note mt-6">Third party subscriptions, phone and messaging charges, API usage and hosting are billed separately where they apply.</p>
      </div>
    </section>
  );
}

/** One AI Solutions page. Section order follows the other service pages. */
export function SolutionPage({ solution: s }: { solution: AiSolution }) {
  const i = aiSolutions.indexOf(s);
  const prev = aiSolutions[(i + aiSolutions.length - 1) % aiSolutions.length]!;
  const next = aiSolutions[(i + 1) % aiSolutions.length]!;
  const path = solutionHref(s.slug);
  const price = s.pricing.kind === "monthly" ? `${usd(s.pricing.plans[0]!.price)}/month` : usd(s.pricing.from);

  return (
    <div className="ai-page">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: AI_NAV_LABEL, path: AI_HUB }, { name: s.title, path }])} />
      <JsonLd data={serviceJsonLd({ title: s.title, description: s.description, slug: s.slug, path })} />

      <header className="relative isolate overflow-hidden pb-14 pt-[calc(var(--header-h)+1.5rem)] sm:pb-20 sm:pt-[calc(var(--header-h)+3rem)]">
        <div className="hero-atmosphere absolute inset-0 -z-10 opacity-80" aria-hidden="true" />
        <div className="wrap-wide grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="lg:col-span-6">
            <div className="mb-5 md:mb-8">
              <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: AI_NAV_LABEL, href: AI_HUB }, { name: s.title }]} />
            </div>
            <SectionLabel>{s.title}</SectionLabel>
            <SplitHeading as="h1" trigger="load" delay={0.05} className="t-h1 mt-6 max-w-[14ch]">{s.headline}</SplitHeading>
            <p className="hero-rise t-lead mt-6" style={{ animationDelay: "0.4s" }}>{s.description}</p>
            <div className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "0.5s" }}>
              <BookAuditLink className="btn btn-primary max-sm:w-full" location={`${s.slug}-hero`}>Book a Free Audit</BookAuditLink>
              <a href="#pricing" className="btn btn-secondary max-sm:w-full">See pricing</a>
            </div>
            <dl className="sp-facts mt-9">
              <div><dt>Starts at</dt><dd>{price}</dd></div>
              <div><dt>Typical setup</dt><dd>{s.timeline}</dd></div>
              <div><dt>Best for</dt><dd>{s.bestFor}</dd></div>
            </dl>
          </div>
          <div className="min-w-0 lg:col-span-6"><SolutionDemo slug={s.slug} /></div>
        </div>
      </header>

      <section aria-labelledby="included-title" className="ai-section border-t border-line">
        <div className="wrap-wide">
          <Head id="included-title" label="What you get" title="Everything in the build" />
          <ul className="sp-inc mt-10">
            {s.included.map((x) => (
              <li key={x.title}>
                <span className="ai-icon"><AiGlyph name={x.icon} /></span>
                <div><h3 className="font-display text-[1.05rem] font-semibold">{x.title}</h3><p className="mt-1 text-sm text-muted">{x.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="tools" aria-labelledby="tools-title" className="ai-section ai-tint border-t border-line">
        <div className="wrap-wide">
          <Head id="tools-title" label="Toolkit" title="Apps we use" text="We pick the right mix for your project and fit around the tools you already have." />
          <ul className="sp-tools mt-10">
            {s.tools.map((t) => (
              <li key={t.name} className="tech-tile">
                <span aria-hidden="true" className="tech-mark">
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny static brand marks, no optimisation needed */}
                  <img src={t.logo} alt="" width={22} height={22} className="tech-img" loading="lazy" />
                </span>
                <span className="min-w-0"><span className="block font-display font-semibold">{t.name}</span><span className="block text-sm text-muted">{t.note}</span></span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-subtle">Product names and logos belong to their owners and do not imply a partnership or endorsement.</p>
        </div>
      </section>

      <section aria-labelledby="estimate-title" className="ai-section border-t border-line">
        <div className="wrap-wide"><SolutionCalculator slug={s.slug} /></div>
      </section>

      <Pricing s={s} />

      <section aria-labelledby="process-title" className="ai-section ai-tint border-t border-line">
        <div className="wrap-wide">
          <Head id="process-title" label="How we work" title="From first call to launch" />
          <ol className="ai-steps mt-12">
            {s.process.map((x) => (
              <li key={x.title} className="ai-step">
                <span className="ai-step-dot"><AiGlyph name={x.icon} size={20} /></span>
                <p className="ai-num mt-5">{x.when}</p>
                <h3 className="t-h4 mt-1">{x.title}</h3>
                <p className="mt-2 text-muted">{x.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="why-title" className="ai-section border-t border-line">
        <div className="wrap-wide">
          <Head id="why-title" label="Why choose us" title={`Why Devereux for ${s.title}`} />
          <ul className="ai-why mt-10">
            {s.why.map((x) => (
              <li key={x.title} className="ai-why-item">
                <span className="ai-icon"><AiGlyph name={x.icon} /></span>
                <div><h3 className="font-display text-[1.05rem] font-semibold">{x.title}</h3><p className="mt-1.5 text-sm text-muted">{x.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ReviewWall reviews={getReviews("ai-business-solutions")} serviceTitle="AI & automation" />

      <section id="faqs" aria-labelledby="faq-title" className="ai-section border-t border-line">
        <div className="wrap-wide grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><Head id="faq-title" label="FAQs" title="Questions, answered" /></div>
          <div className="lg:col-span-8"><FAQAccordion faqs={s.faqs} /></div>
        </div>
      </section>

      <section aria-labelledby="cta-title" className="ai-cta-wrap">
        <div className="wrap-wide">
          <div className="ai-cta">
            <SplitHeading id="cta-title" className="t-h2 mx-auto max-w-[18ch]">Let’s see what this could do for you.</SplitHeading>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <BookAuditLink className="btn btn-primary max-sm:w-full" location={`${s.slug}-cta`}>Book a Free Audit</BookAuditLink>
              <Link href={contact(s.title)} className="btn btn-secondary max-sm:w-full">Send an enquiry</Link>
            </div>
          </div>
        </div>
      </section>

      <nav aria-label="Other AI solutions" className="border-t border-line">
        <div className="wrap-wide grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {[{ dir: "Previous solution", x: prev }, { dir: "Next solution", x: next }].map(({ dir, x }, k) => (
            <Link key={dir} href={solutionHref(x.slug)} className="arrow-host group flex items-center justify-between gap-6 py-8 transition-colors hover:text-accent-bright sm:px-8 sm:first:pl-0 sm:last:pr-0">
              <span><span className="t-caption block">{dir}</span><span className="t-h4 mt-1 block">{x.title}</span></span>
              <ArrowRight className={k === 0 ? "rotate-180" : undefined} />
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

/** Links to all six solutions, shown on the AI overview page. */
export function SolutionCards() {
  return (
    <ul className="sp-cards mt-10">
      {aiSolutions.map((s) => (
        <li key={s.slug}>
          <Link href={solutionHref(s.slug)} className="arrow-host sp-card">
            <span className="ai-icon"><AiGlyph name={s.icon} /></span>
            <span className="min-w-0 flex-1"><span className="block font-display font-semibold">{s.title}</span><span className="mt-1 block text-sm text-muted">{s.menu}</span></span>
            <ArrowRight size={18} className="shrink-0" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
