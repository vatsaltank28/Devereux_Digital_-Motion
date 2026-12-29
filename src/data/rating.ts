export interface PublicRating {
  /** Average out of 5, exactly as the platform shows it. */
  score: number;
  /** Number of public reviews behind that average. */
  count: number;
  /** Platform name, e.g. "Facebook". */
  source: string;
  /** Public page where visitors can check it. */
  href: string;
}

/**
 * The star line under the "Book a Free 15 Minute Call" buttons (RatingLine.tsx).
 * Null hides the line. Fill it in once the real rating is public, for example:
 * { score: 5, count: 5, source: "Facebook", href: "https://www.facebook.com/…/reviews" }
 */
export const publicRating: PublicRating | null = null;
