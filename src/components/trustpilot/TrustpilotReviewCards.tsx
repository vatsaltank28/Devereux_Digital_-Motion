import { trustpilotReviews } from "@/data/trustpilotReviews";
import { QuoteCard } from "@/components/ui/QuoteCard";
import { cn } from "@/lib/cn";
import { TrustpilotLink, TrustpilotStar } from "./TrustpilotLink";

const fmt = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Verbatim Trustpilot reviews as site styled cards, each linking to the original review. */
export function TrustpilotReviewCards({ className }: { className?: string }) {
  return (
    <div>
    <ul className={cn("tp-cards", className)}>
      {trustpilotReviews.map((r, i) => (
        <li key={r.url} className="flex">
          <QuoteCard
            title={r.title}
            quote={r.text}
            name={r.name}
            role={r.service}
            location={`${r.country === "US" ? "United States" : r.country}, ${fmt.format(new Date(r.date))}`}
            tone={i}
            action={<TrustpilotLink href={r.url} className="qc-link"><TrustpilotStar size={14} />Review on Trustpilot</TrustpilotLink>}
          />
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
