import type { Metadata } from "next";
import { aiFaqs } from "@/data/aiAutomation";
import { getFaqs, homeFaqs } from "@/data/faqs";
import { publishedServices } from "@/data/services";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { FinalCTA } from "@/components/home/FinalCTA";
import { FAQAccordion } from "@/components/services/FAQAccordion";
import { ServiceSection } from "@/components/services/ServiceSection";

export const metadata: Metadata = buildMetadata({
  title: "Frequently Asked Questions",
  description: "Answers about working with Devereux Digitals: services, timelines, pricing, payments, support, websites, marketing, branding and AI automation.",
  path: "/faq",
});

const groups = [
  { id: "general", title: "Working with us", faqs: homeFaqs },
  ...publishedServices.map((s) => ({ id: s.slug, title: s.title, faqs: s.slug === "ai-business-solutions" ? aiFaqs : getFaqs(s.slug) })),
].filter((g) => g.faqs.length > 0);

/** Every FAQ on the site in one place, grouped by service. */
export default function FaqPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "FAQs", path: "/faq" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: groups.flatMap((g) => g.faqs).map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
        }}
      />
      <PageHero label="FAQs" title="Questions, answered." description="Everything clients usually ask before starting a project, grouped by service." trail={[{ name: "Home", href: "/" }, { name: "FAQs" }]}>
        <ul className="flex flex-wrap gap-2.5" aria-label="Jump to a topic">
          {groups.map((g) => <li key={g.id}><a href={`#${g.id}`} className="btn btn-secondary btn-sm">{g.title}</a></li>)}
        </ul>
      </PageHero>
      {groups.map((g) => (
        <ServiceSection key={g.id} id={g.id} label="FAQs" title={g.title} className="scroll-mt-[var(--header-h)]">
          <FAQAccordion faqs={g.faqs} />
        </ServiceSection>
      ))}
      <FinalCTA heading="Still have a question?" description="Tell us what you need and we will reply within one business day." location="faq-final-cta" />
    </>
  );
}
