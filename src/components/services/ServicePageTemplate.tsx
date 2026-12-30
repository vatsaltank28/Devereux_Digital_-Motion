import type { Service } from "@/data/types";
import { getFaqs } from "@/data/faqs";
import { getReviews } from "@/data/reviews";
import { included } from "@/data/included";
import { serviceWork } from "@/data/media";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { ServiceHero } from "./ServiceHero";
import { IncludedList } from "./IncludedList";
import { WorkGallery } from "./WorkGallery";
import { ReviewWall } from "./ReviewWall";
import { DemoNote } from "@/components/ui/DemoNote";
import { ProcessSteps } from "./ProcessSteps";
import { WhatToExpect } from "./WhatToExpect";
import { ServiceExtras } from "./ServiceExtras";
import { ToolLogos } from "./ToolLogos";
import { ServiceCaseStudies } from "./ServiceCaseStudies";
import { projectsForService } from "@/data/portfolio";
import { ServicePricing } from "./ServicePricing";
import { getPricing } from "@/data/pricing";
import { FAQAccordion } from "./FAQAccordion";
import { ServiceSection } from "./ServiceSection";
import { ServiceCTA } from "./ServiceCTA";
import { RelatedServices } from "./RelatedServices";
import { SectionNav, type SectionLink } from "./SectionNav";
import { LinkButton } from "@/components/ui/Button";
import { AdBudgetPlanner } from "./AdBudgetPlanner";
import { PaidAdsDemo } from "@/components/work/demos/PaidAdsDemo";

/**
 * Reusable service detail template (PRD §9). All copy comes from `Service` + related data modules;
 * sequence follows DESIGN.md §5.2. Sections without content (e.g. testimonials) are omitted, never faked.
 */
export function ServicePageTemplate({ service }: { service: Service }) {
  const reviews = getReviews(service.slug);
  const work = serviceWork[service.slug] ?? [];
  // Services with live case studies lead with them; their feature image moves underneath.
  const hasLiveWork = service.slug === "digital-marketing" || projectsForService(service.slug).some((p) => p.caseStudy);
  // Editing is delivered by Devereux Edits: per the client, show only what's included, reviews and the link.
  const isEditing = service.slug === "video-content";
  const faqs = getFaqs(service.slug);
  const price = getPricing(service.slug);
  const gallery = isEditing ? [] : hasLiveWork ? work.slice(1) : work;
  const sections = [
    hasLiveWork && { id: "case-studies", label: service.slug === "digital-marketing" ? "Projects" : "Case studies" },
    service.slug === "paid-advertising" && { id: "demo", label: "Try it" },
    { id: "included", label: "What’s included" },
    service.slug === "paid-advertising" && { id: "budget", label: "Plan a budget" },
    gallery.length > 0 && { id: "work", label: "Work" },
    price && { id: "pricing", label: "Pricing" },
    service.processSteps.length > 0 && { id: "process", label: "Process" },
    reviews.length > 0 && { id: "reviews", label: "Reviews" },
    faqs.length > 0 && { id: "faqs", label: "FAQs" },
  ].filter((x): x is SectionLink => Boolean(x));

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.title, path: `/services/${service.slug}` },
        ])}
      />
      {/* Master prompt §7 order: Overview, Included, Selected Work, Pricing & Add ons, How It Works,
          Why Choose (What to expect), Reviews, FAQs, CTA. Sections without real content are omitted. */}
      <JsonLd data={serviceJsonLd({ title: service.title, description: service.seoDescription, slug: service.slug })} />
      <ServiceHero
        service={service}
        cover={hasLiveWork ? undefined : work[0]}
        showVisual={!hasLiveWork}
        workHref={hasLiveWork ? "#case-studies" : "#work"}
        from={price?.starting}
      />
      {/* Client request: the marketing experience comes before everything else on these two pages. */}
      {(service.slug === "paid-advertising" || service.slug === "digital-marketing") && (
        <section aria-labelledby="studio-band-title" className="pb-10 md:pb-16">
          <div className="wrap-wide">
            <div className="studio-band">
              <div>
                <h2 id="studio-band-title" className="t-h2">What would this look like for your business?</h2>
                <p className="t-body mt-3">Answer four quick questions in the Marketing Studio and see where we would start, with a sample campaign for your kind of business.</p>
              </div>
              <LinkButton href="/marketing-studio" arrow location={`studio-band:${service.slug}`} className="max-sm:w-full">Build My Marketing Experience</LinkButton>
              <DemoNote />
            </div>
          </div>
        </section>
      )}
      <SectionNav items={sections} />
      <ServiceCaseStudies slug={service.slug} serviceTitle={service.shortTitle} spotlight={hasLiveWork ? work[0] : undefined} />
      {service.slug === "paid-advertising" && (
        <section id="demo" aria-labelledby="ads-demo-title" className="section-tight scroll-mt-[var(--header-h)] border-t border-line">
          <div className="wrap-wide">
            <h2 id="ads-demo-title" className="t-h2 max-w-[18ch]">See what your ad budget can do.</h2>
            <p className="t-body mb-8 mt-4 max-w-[62ch]">Choose a business, pick the better ad and watch the campaign run. You’ll also see the work our team does at each stage.</p>
            <PaidAdsDemo />
          </div>
        </section>
      )}
      <IncludedList items={included[service.slug] ?? []} />
      {service.slug === "paid-advertising" && price && (
        <section id="budget" aria-labelledby="budget-title" className="section-tight border-t border-line">
          <div className="wrap-wide">
            <h2 id="budget-title" className="t-h2 max-w-[20ch]">What would your ads need to earn?</h2>
            <p className="t-body mb-8 mt-4 max-w-[62ch]">Set your own numbers to find the point where a month of ads pays for itself, before you spend anything.</p>
            <AdBudgetPlanner plans={price.monthly} />
          </div>
        </section>
      )}
      {service.slug === "ecommerce-solutions" && (
        <section aria-labelledby="shop-demo-title" className="section-tight border-t border-line">
          <div className="wrap-wide grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-12">
            <div>
              <h2 id="shop-demo-title" className="t-h3">See how an ad becomes an order.</h2>
              <p className="t-body mt-3">Shop the Aurelle campaign yourself: fill a bag, walk away, and see what brings you back.</p>
            </div>
            <LinkButton href="/work/aurelle#demo" arrow location="ecommerce-demo" className="max-sm:w-full">Try the shopping demo</LinkButton>
          </div>
        </section>
      )}
      <ServiceExtras slug={service.slug} />
      <ToolLogos slug={service.slug} />
      {!isEditing && <WorkGallery images={gallery} serviceTitle={service.title} projects={projectsForService(service.slug)} />}
      {price && <ServicePricing pricing={price} slug={service.slug} serviceTitle={service.shortTitle} />}
      {service.processSteps.length > 0 && <ProcessSteps steps={service.processSteps} />}
      <WhatToExpect />
      <ReviewWall reviews={reviews} serviceTitle={service.shortTitle} />
      {faqs.length > 0 && (
        <ServiceSection id="faqs" label="FAQs" title="Questions, answered">
          <FAQAccordion faqs={faqs} initialCount={2} />
        </ServiceSection>
      )}
      <ServiceCTA service={service} />
      <RelatedServices slug={service.slug} />
    </>
  );
}
