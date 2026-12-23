import Link from "next/link";
import { featuredFaqs } from "@/data/faqs";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArrowRight } from "@/components/ui/Icons";
import { FAQAccordion } from "@/components/services/FAQAccordion";

export function HomeFAQ() {
  return (
    <section id="faq" aria-labelledby="home-faq-title" className="section-tight scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <div className="text-center">
          <SectionLabel>FAQ</SectionLabel>
          <h2 id="home-faq-title" className="t-h2 mt-4">Questions, answered.</h2>
        </div>
        <div className="mx-auto mt-8 max-w-[56rem] md:mt-10"><FAQAccordion faqs={featuredFaqs} /></div>
        <p className="mt-8 text-center"><Link href="/faq" className="btn btn-secondary"><span>View all FAQs</span><ArrowRight /></Link></p>
      </div>
    </section>
  );
}
