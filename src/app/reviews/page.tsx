import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { TrustBox } from "@/components/trustpilot/TrustBox";
import { TrustpilotReviewCards } from "@/components/trustpilot/TrustpilotReviewCards";
import { TrustpilotLink } from "@/components/trustpilot/TrustpilotLink";
import { FacebookReviews } from "@/components/ui/FacebookReviews";
import { FinalCTA } from "@/components/home/FinalCTA";
import { FeaturedReview } from "@/components/home/FeaturedReview";

export const metadata: Metadata = buildMetadata({
  title: "Client Reviews",
  description: "Read public Facebook and Trustpilot reviews from clients who have worked with Devereux Digitals on websites, marketing, AI automation and more.",
  path: "/reviews",
});

export default function ReviewsPage() {
  return (
    <>
      <PageHero
        label="Reviews"
        title="Client experiences. Real results."
        description="Discover what our clients have to say about working with Devereux Digitals."
        trail={[{ name: "Home", href: "/" }, { name: "Reviews" }]}
      >
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <TrustBox kind="mini" height="110px" className="tp-hero-mini" fallback={null} />
          <TrustpilotLink className="btn btn-primary btn-sm">Write a review on Trustpilot</TrustpilotLink>
        </div>
      </PageHero>

      <FacebookReviews />

      <section aria-labelledby="tp-all-title" className="border-t border-line py-16 sm:py-24">
        <div className="wrap-wide">
          <h2 id="tp-all-title" className="t-h2">Reviews on Trustpilot</h2>
          <p className="mt-4 max-w-[36rem] text-muted">
            Reviews are written and published on Trustpilot, an independent review platform. We show them as they appear there.
          </p>
          <div className="mt-10">
            <TrustBox
              kind="grid"
              height="1000px"
              className="tp-grid"
              fallback={<TrustpilotReviewCards className="tp-cards-page" />}
            />
          </div>
        </div>
      </section>

      <FeaturedReview />

      <section aria-labelledby="tp-cta-title" className="border-t border-line py-16 sm:py-24">
        <div className="wrap-wide max-w-[44rem] text-center">
          <h2 id="tp-cta-title" className="t-h2">Worked with us?</h2>
          <p className="mx-auto mt-4 max-w-[34rem] text-muted">
            Your feedback helps us improve and helps other businesses make informed decisions.
          </p>
          <TrustpilotLink className="btn btn-secondary mt-8">Share your experience</TrustpilotLink>
        </div>
      </section>

      <FinalCTA
        heading="Have an idea worth building?"
        description="Let’s turn your vision into something real."
        primaryLabel="Start a Project"
        secondary={{ label: "See our work", href: "/work" }}
        location="reviews-final-cta"
      />
    </>
  );
}
