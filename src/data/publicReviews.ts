import { trustpilot } from "@/lib/trustpilot";
import { facebookReviews } from "./facebookReviews";
import { trustpilotReviews } from "./trustpilotReviews";

/** One public review, ready for a card. */
export interface PublicReview {
  id: string;
  source: "Facebook" | "Trustpilot";
  text: string;
  name: string;
  photo?: string;
  location?: string;
  date: string;
  url: string;
  /** False when only the profile page can be linked, not the review itself. */
  exact: boolean;
}

const COUNTRIES: Record<string, string> = { US: "United States", IN: "India" };

const all: PublicReview[] = [
  ...facebookReviews.map((r) => ({ ...r, id: `facebook-${r.name}`, source: "Facebook" as const, exact: true })),
  ...trustpilotReviews.map((r) => ({ id: `trustpilot-${r.name}`, source: "Trustpilot" as const, text: r.text, name: r.name, photo: r.photo, location: COUNTRIES[r.country] ?? r.country, date: r.date, url: r.url ?? trustpilot.profileUrl, exact: Boolean(r.url) })),
];

/** Shown on the homepage, in this order. */
const FEATURED = ["trustpilot-Cavance", "facebook-Brandon Hayes", "facebook-Felix Weber", "facebook-Jack Thompson", "trustpilot-Aiden Sinclair"];

export const featuredReviews = FEATURED.map((id) => all.find((r) => r.id === id)!);
/** Every public review: the homepage ones first, then the rest, newest first. */
export const publicReviews = [...featuredReviews, ...all.filter((r) => !FEATURED.includes(r.id)).sort((a, b) => b.date.localeCompare(a.date))];
