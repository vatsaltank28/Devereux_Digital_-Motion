import { facebookReviews, facebookReviewsUrl } from "./facebookReviews";

export interface PublicRating {
  /** The bold part, exactly as the platform shows it: "100% recommend", or "4.9 / 5" where there is a star score. */
  headline: string;
  /** Number of public reviews behind it. */
  count: number;
  /** Platform name, e.g. "Facebook". */
  source: string;
  /** Public page where visitors can check it. */
  href: string;
}

/**
 * The star line under the "Book a Free 15 Minute Call" buttons (RatingLine.tsx). Null hides it.
 * Facebook shows "100% recommend" and no score out of 5 (checked 30 December 2026). Update it when Facebook changes.
 */
export const publicRating: PublicRating | null = { headline: "100% recommend", count: facebookReviews.length, source: "Facebook", href: facebookReviewsUrl };
