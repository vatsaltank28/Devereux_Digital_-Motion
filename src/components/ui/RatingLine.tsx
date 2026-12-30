import { publicRating } from "@/data/rating";
import { cn } from "@/lib/cn";

/** Star, rating and total review count. Plain text, not a link, at the client's request. */
export function RatingLine({ className }: { className?: string }) {
  return (
    <p className={cn("rating-line text-muted", className)}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="#f5b301"><path d="M12 1.8l3.15 6.4 7.05 1.02-5.1 4.97 1.2 7.02L12 17.9l-6.3 3.31 1.2-7.02-5.1-4.97 7.05-1.02z" /></svg>
      <strong>{publicRating.headline}</strong> from {publicRating.count} reviews on {publicRating.channels}
    </p>
  );
}
