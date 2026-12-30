import { publicRating, type PublicRating } from "@/data/rating";
import { cn } from "@/lib/cn";

/** Star, rating and review count, linked to the platform. Renders nothing until a real rating is set in data/rating.ts. */
export function RatingLine({ className, rating = publicRating }: { className?: string; rating?: PublicRating | null }) {
  if (!rating) return null;
  return (
    <a href={rating.href} target="_blank" rel="noopener noreferrer" className={cn("inline-flex min-h-11 flex-wrap items-center gap-x-2 text-muted max-sm:gap-x-1.5 max-sm:text-[0.88rem]", className)}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="#f5b301"><path d="M12 1.8l3.15 6.4 7.05 1.02-5.1 4.97 1.2 7.02L12 17.9l-6.3 3.31 1.2-7.02-5.1-4.97 7.05-1.02z" /></svg>
      <strong className="font-semibold text-ink">{rating.headline}</strong>
      <span>from {rating.count.toLocaleString("en-US")} {rating.source} {rating.count === 1 ? "review" : "reviews"}</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
