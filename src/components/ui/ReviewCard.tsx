import Image from "next/image";
import type { PublicReview } from "@/data/publicReviews";
import { StarIcon } from "./Icons";

const fmt = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

/**
 * One public review in the client's reference format: stars, quote, photo, name and details. The whole card opens the
 * original. Facebook reviews are recommendations without a star score, so they say "Recommends" beside one star.
 */
export function ReviewCard({ r }: { r: PublicReview }) {
  const facebook = r.source === "Facebook";
  return (
    <figure className="rc">
      {facebook ? <p className="rc-stars"><StarIcon size={16} />Recommends</p> : <p className="rc-stars" role="img" aria-label="Rated 5 out of 5">{[1, 2, 3, 4, 5].map((n) => <StarIcon key={n} size={16} />)}</p>}
      <blockquote>“{r.text}”</blockquote>
      <figcaption>
        <span aria-hidden="true" className="rc-photo">{r.photo ? <Image src={r.photo} alt="" width={44} height={44} unoptimized /> : initials(r.name)}</span>
        <span className="rc-who">
          <b>{r.name}</b>
          <a href={r.url} target="_blank" rel="noopener noreferrer">{r.exact ? `See the review on ${r.source}` : `See our reviews on ${r.source}`}<span className="sr-only"> from {r.name} (opens in a new tab)</span></a>
          <span>{[r.location, fmt.format(new Date(r.date))].filter(Boolean).join(", ")}</span>
        </span>
      </figcaption>
    </figure>
  );
}
