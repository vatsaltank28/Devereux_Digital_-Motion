import type { Metadata } from "next";
import { faqGroups, generalFaqs } from "@/data/faqs";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { FinalCTA } from "@/components/home/FinalCTA";
import { FAQAccordion } from "@/components/services/FAQAccordion";
import { ServiceSection } from "@/components/services/ServiceSection";

export const metadata: Metadata = buildMetadata({
  title: "Frequently Asked Questions",
  description: "Answers about working with Devereux Digitals: services, pricing, timelines, support, custom development and AI automation.",
  path: "/faq",
});

/** The general questions. Service questions are answered on each service page. */
export default function FaqPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Resources", path: "/resources" }, { name: "FAQs", path: "/faq" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: generalFaqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
        }}
      />
      <PageHero label="Frequently Asked Questions" title="Clear answers before we get started." description="Whether you’re building a digital product, improving your online presence, growing a brand, or automating repetitive work, here’s what you should know about working with Devereux Digitals." trail={[{ name: "Home", href: "/" }, { name: "Resources", href: "/resources" }, { name: "FAQs" }]}>
        <ul className="flex flex-wrap gap-2.5" aria-label="Jump to a topic">
          {faqGroups.map((g) => <li key={g.id}><a href={`#${g.id}`} className="btn btn-secondary btn-sm">{g.title}</a></li>)}
        </ul>
      </PageHero>
      {faqGroups.map((g) => (
        <ServiceSection key={g.id} id={g.id} label="FAQs" title={g.title} className="scroll-mt-[var(--header-h)]">
          <FAQAccordion faqs={g.faqs} />
        </ServiceSection>
      ))}
      <FinalCTA heading="Still have questions?" description="Let’s talk about what you’re trying to build, improve or grow." primaryLabel="Contact our team" callLabel="Book a consultation" location="faq-final-cta" />
    </>
  );
}
