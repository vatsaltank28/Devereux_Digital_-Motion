import { featuredReview, getReviews } from "@/data/reviews";
import { featuredReviewImage } from "@/data/media";
import { Lightbox } from "@/components/ui/Lightbox";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/motion/Reveal";
import { QuoteCard } from "@/components/ui/QuoteCard";

/**
 * The client's headline review, in the client approved testimonial card layout:
 * title + score, stars, quote, client line. The original chat opens from a compact "See Chat"
 * pill inside the card, with a green pulse so it reads as tappable even at a small size.
 */
const proof = ["paid-advertising", "digital-marketing", "web-design-development"].flatMap((slug) => getReviews(slug).filter((r) => r.chat).slice(0, 1).map((r) => ({ ...r, slug })));

/** The message cards alone, shared by the homepage tab and the reviews page. */
export function DirectFeedback() {
  return (
    <div className="flex flex-col items-center">
      <p className="mb-7 max-w-[36rem] text-center text-muted">Messages clients sent to us directly, separate from our public reviews. Open any chat to see the original screenshot.</p>
      <Reveal className="w-full max-w-[44rem]">
        <QuoteCard
          large
          quote={featuredReview.quote}
          name={featuredReview.name}
          role={featuredReview.role}
          location="Ongoing partnership"
          note="Unedited screenshot of the client’s message, names blurred for privacy."
          action={<Lightbox image={featuredReviewImage} label={`See Chat from ${featuredReview.name}`} caption="Original client chat (names blurred for privacy)" className="chat-pill"><svg aria-hidden="true" className="chat-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h16v11H9l-5 4z" /></svg>See Chat</Lightbox>}
        />
      </Reveal>
      <ul className="mt-4 grid w-full gap-4 md:grid-cols-3">
        {proof.map((r, i) => (
          <li key={r.service} id={`review-${r.slug}`} className="flex scroll-mt-[calc(var(--header-h)+1.5rem)]">
            <QuoteCard
              quote={r.quote}
              name={r.name}
              role={r.role}
              location={r.service}
              tone={i + 1}
              action={r.chat && <Lightbox image={r.chat} label={`See chat from ${r.name}, ${r.service}`} caption="Original client chat (names blurred for privacy)" className="chat-pill"><svg aria-hidden="true" className="chat-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h16v11H9l-5 4z" /></svg>See Chat</Lightbox>}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FeaturedReview() {
  return (
    <section id="reviews" aria-labelledby="featured-review-title" className="featured-review relative isolate overflow-hidden border-t border-line">
      <div aria-hidden="true" className="featured-review-glow" />
      <div className="wrap-wide flex flex-col items-center">
        <SectionLabel>Direct Client Feedback</SectionLabel>
        <h2 id="featured-review-title" className="t-h2 mt-5 text-center">
          What clients say about working with us
        </h2>
        <div className="mt-4 w-full"><DirectFeedback /></div>
      </div>
    </section>
  );
}
