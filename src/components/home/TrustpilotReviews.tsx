import Link from "next/link";
import { TrustBox } from "@/components/trustpilot/TrustBox";
import { TrustpilotReviewCards } from "@/components/trustpilot/TrustpilotReviewCards";
import { SectionLabel } from "@/components/ui/SectionLabel";

/**
 * Homepage Trustpilot section: proportionate to a young profile. The rating, count and review
 * text come only from the official carousel TrustBox; until it is configured the right column
 * points visitors to the live profile instead of showing copied values.
 */
export function TrustpilotReviews() {
  return (
    <section id="trustpilot" aria-labelledby="tp-home-title" className="tp-home border-t border-line">
      <div className="wrap-wide tp-home-grid">
        <div>
          <SectionLabel>Public Trustpilot Reviews</SectionLabel>
          <h2 id="tp-home-title" className="t-h2 mt-5">Trusted by our clients</h2>
          <p className="mt-4 max-w-[30rem] text-[1.0625rem] leading-relaxed text-muted">
            Written and published by clients on Trustpilot, an independent platform. Each one links to the original review.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/reviews" className="btn btn-primary btn-sm">Read all reviews</Link>
          </div>
        </div>
        <div className="tp-home-widget">
          <TrustBox
            kind="carousel"
            height="240px"
            fallback={<TrustpilotReviewCards className="tp-cards-home" />}
          />
        </div>
      </div>
    </section>
  );
}
