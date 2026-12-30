import { facebookReviews, facebookReviewsUrl } from "@/data/facebookReviews";
import { RatingLine } from "./RatingLine";
import { QuoteCard } from "./QuoteCard";
import { ArrowRight } from "./Icons";
import Link from "next/link";
import { cn } from "@/lib/cn";

const fmt = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** Public Facebook recommendations, word for word. `limit` is for the homepage; the reviews page shows them all. */
export function FacebookReviews({ limit }: { limit?: number }) {
  const list = facebookReviews.slice(0, limit);
  return (
    <section id="facebook-reviews" aria-labelledby="fb-title" className="section-tight border-t border-line">
      <div className="wrap-wide">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 id="fb-title" className="t-h2 max-w-[18ch]">{limit ? "What clients say about working with us." : "Reviews on Facebook"}</h2>
          <RatingLine />
        </div>
        <ul className={cn("qc-list", list.length === 7 && "is-seven")}>
          {list.map((r, i) => (
            <li key={r.name}><QuoteCard quote={r.text} name={r.name} photo={r.photo} role={r.role ?? "Recommends us on Facebook"} location={r.location ?? fmt.format(new Date(r.date))} tone={i} /></li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          {limit && <Link href="/reviews" className="btn btn-primary">Read all our reviews <ArrowRight /></Link>}
          <a href={facebookReviewsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">See them on Facebook<span className="sr-only"> (opens in a new tab)</span></a>
        </div>
      </div>
    </section>
  );
}
