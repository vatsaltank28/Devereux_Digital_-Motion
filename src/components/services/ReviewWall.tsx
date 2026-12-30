import type { Review } from "@/data/reviews";
import { Lightbox } from "@/components/ui/Lightbox";
import { QuoteCard } from "@/components/ui/QuoteCard";
import { Reveal } from "@/components/motion/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { cn } from "@/lib/cn";

export function Stars({ size = 18 }: { size?: number }) {
  return (
    <span className="flex gap-1" role="img" aria-label="Rated 5 out of 5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" width={size} height={size} aria-hidden="true" className="review-star">
          <path fill="currentColor" d="M10 1.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L10 14.9l-5.25 2.75 1-5.85L1.5 7.7l5.9-.9z" />
        </svg>
      ))}
    </span>
  );
}

/** One review in the shared card format, with the original chat where there is one. */
export function ReviewCard({ review, tone }: { review: Review; tone: number }) {
  return (
    <QuoteCard
      quote={review.quote}
      name={review.name}
      role={review.role}
      location={review.service}
      tone={tone}
      action={review.chat && <Lightbox image={review.chat} label={`See Chat from ${review.name}`} caption="Original client chat" className="chat-pill">See Chat <span aria-hidden="true">→</span></Lightbox>}
    />
  );
}

/** Reviews at the end of each service page: chat-proof reviews lead, written reviews follow. */
export function ReviewWall({ reviews, serviceTitle }: { reviews: Review[]; serviceTitle: string }) {
  if (reviews.length === 0) return null;
  const proof = reviews.filter((r) => r.chat);
  const ordered = [...proof, ...reviews.filter((r) => !r.chat)];
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="section-tight relative isolate overflow-hidden border-t border-line">
      <div aria-hidden="true" className="review-wall-glow" />
      <div className="wrap-wide">
        <div className="mb-7 grid gap-4 md:mb-12 md:gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel>Direct client feedback</SectionLabel>
            <SplitHeading id="reviews-title" className="t-h2 mt-5 max-w-[18ch]">
              {`What our ${serviceTitle} clients say.`}
            </SplitHeading>
            <p className="mt-4 max-w-[34rem] text-muted">Feedback clients sent to us directly. It is not published or verified by Trustpilot.</p>
          </div>
          <div className="flex items-center gap-4 lg:col-span-5 lg:justify-end">
            <span className="font-display text-4xl font-semibold tracking-tight md:text-5xl">5.0</span>
            <span>
              <Stars />
              <span className="mt-1 block text-sm text-muted">
                {reviews.length} client reviews{proof.length > 0 && ` · ${proof.length} with chat proof`}
              </span>
            </span>
          </div>
        </div>
        <ul className={cn("review-rail flex gap-4 pt-3 md:grid md:gap-5 md:grid-cols-2", ordered.length % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-2")}>
          {ordered.map((r, i) => (
            <li key={r.name + i} className="flex max-md:w-[86%] max-md:shrink-0 max-md:snap-start">
              <Reveal delay={(i % 3) * 0.07} className="flex w-full">
                <ReviewCard review={r} tone={i} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
