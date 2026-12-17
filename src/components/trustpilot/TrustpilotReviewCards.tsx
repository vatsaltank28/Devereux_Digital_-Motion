import { trustpilotReviews } from "@/data/trustpilotReviews";
import { Stars } from "@/components/services/ReviewWall";
import { cn } from "@/lib/cn";
import { TrustpilotLink, TrustpilotStar } from "./TrustpilotLink";

const fmt = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Verbatim Trustpilot reviews as site styled cards, each linking to the original review. */
export function TrustpilotReviewCards({ className }: { className?: string }) {
  return (
    <div>
    <ul className={cn("tp-cards", className)}>
      {trustpilotReviews.map((r) => (
        <li key={r.url} className="flex">
          <figure className="ft-card flex w-full flex-col">
            <div className="flex items-center justify-between gap-3">
              <Stars size={18} />
              <time dateTime={r.date} className="text-sm text-muted">{fmt.format(new Date(r.date))}</time>
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold leading-snug">{r.title}</h3>
            <blockquote className="mt-3 text-[0.98rem] leading-relaxed">“{r.text}”</blockquote>
            <figcaption className="ft-foot mt-auto">
              <span className="min-w-0">
                <span className="block font-display font-semibold">{r.name}</span>
                <span className="block text-sm text-muted">{r.country} · {r.service}</span>
              </span>
              <TrustpilotLink href={r.url} className="tp-source">
                <TrustpilotStar size={14} />
                Review on Trustpilot
              </TrustpilotLink>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
    <div className="tp-attrib">
      <p className="flex items-center gap-2 text-sm text-muted">
        <TrustpilotStar size={16} />
        Reviews from Trustpilot, quoted word for word
      </p>
      <TrustpilotLink className="btn btn-secondary btn-sm">Read all our reviews on Trustpilot</TrustpilotLink>
    </div>
    </div>
  );
}
