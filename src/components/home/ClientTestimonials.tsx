import Link from "next/link";
import { TrustBox } from "@/components/trustpilot/TrustBox";
import { TrustpilotReviewCards } from "@/components/trustpilot/TrustpilotReviewCards";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArrowRight } from "@/components/ui/Icons";
import { DirectFeedback } from "./FeaturedReview";
import { TestimonialTabs } from "./TestimonialTabs";

/** Homepage testimonials: public Trustpilot reviews and direct client messages, kept apart in two tabs. */
export function ClientTestimonials() {
  return (
    <section id="reviews" aria-labelledby="testimonials-title" className="section-tight border-t border-line">
      <div className="wrap-wide">
        <div className="mb-8 text-center">
          <SectionLabel>Client Testimonials</SectionLabel>
          <h2 id="testimonials-title" className="t-h2 mt-5">Trusted by our clients</h2>
        </div>
        <TestimonialTabs
          label="Client testimonials"
          tabs={[
            {
              id: "trustpilot",
              label: "Trustpilot Reviews",
              panel: (
                <div id="trustpilot" className="scroll-mt-[calc(var(--header-h)+7rem)]">
                  <p className="mx-auto mb-7 max-w-[36rem] text-center text-muted">Written and published by clients on Trustpilot, an independent platform. Each one links to the original review.</p>
                  <TrustBox kind="carousel" height="240px" fallback={<TrustpilotReviewCards className="tp-cards-home" />} />
                </div>
              ),
            },
            { id: "direct", label: "Direct Feedback", panel: <DirectFeedback /> },
          ]}
        />
        <p className="mt-8 text-center"><Link href="/reviews" className="link-arrow inline-flex min-h-11 items-center">Read all reviews <ArrowRight /></Link></p>
      </div>
    </section>
  );
}
