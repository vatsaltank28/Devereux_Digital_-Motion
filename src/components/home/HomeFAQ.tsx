import { homeFaqs } from "@/data/faqs";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { FAQAccordion } from "@/components/services/FAQAccordion";

export function HomeFAQ() {
  return (
    <section id="faq" aria-labelledby="home-faq-title" className="section-tight scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <div className="text-center">
          <SectionLabel>FAQ</SectionLabel>
          <h2 id="home-faq-title" className="t-h2 mt-4">Got questions before getting started?</h2>
          <p className="mt-4 text-muted">A few quick answers to help you make your next move.</p>
        </div>
        <div className="mx-auto mt-8 max-w-[56rem] md:mt-10"><FAQAccordion faqs={homeFaqs} initialCount={4} /></div>
      </div>
    </section>
  );
}
