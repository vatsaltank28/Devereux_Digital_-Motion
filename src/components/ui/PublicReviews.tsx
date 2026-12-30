import Link from "next/link";
import { featuredReviews, publicReviews } from "@/data/publicReviews";
import { trustpilot } from "@/lib/trustpilot";
import { ArrowRight } from "./Icons";
import { ReviewCard } from "./ReviewCard";
import "@/styles/reviews.css";

/** Facebook and Trustpilot reviews together, word for word. The homepage shows a few; the reviews page shows them all. */
export function PublicReviews({ featured }: { featured?: boolean }) {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="section-tight border-t border-line">
      <div className="wrap-wide">
        <h2 id="reviews-title" className="t-h2 max-w-[18ch]">{featured ? "What clients say about working with us." : "All public reviews"}</h2>
        <ul className="rc-list">
          {(featured ? featuredReviews : publicReviews).map((r) => <li key={r.id}><ReviewCard r={r} /></li>)}
          <li>
            {featured ? (
              <Link href="/reviews" className="rc-more"><b>Read more client reviews</b><ArrowRight /></Link>
            ) : (
              <a href={trustpilot.profileUrl} target="_blank" rel="noopener noreferrer" className="rc-more"><b>Worked with us? Leave a review on Trustpilot</b><ArrowRight /><span className="sr-only">(opens in a new tab)</span></a>
            )}
          </li>
        </ul>
      </div>
    </section>
  );
}
