/**
 * Client approved Trustpilot reviews, quoted verbatim from the public profile (checked Dec 2026).
 * Only add reviews that are about working with us and
 * are publicly visible on the profile; never edit the wording.
 */
export interface TrustpilotReview {
  title: string;
  text: string;
  name: string;
  country: string;
  /** Date the review was published on Trustpilot (ISO). */
  date: string;
  stars: 5;
  /** The service the review itself talks about. */
  service: string;
  /** Link to the review itself, where known. */
  url?: string;
  photo?: string;

}

export const trustpilotReviews: TrustpilotReview[] = [
  {
    title: "Highly Recommended",
    text: "Really good experience with them, absolutely loved the communication with the founder and the website with the ai automations was mind blowing totally worth it to start your business and take it to heights",
    name: "Cavance",
    photo: "/reviews/people/cavance.png",
    country: "IN",
    date: "2026-12-26",
    stars: 5,
    service: "Web Design & Development",
  },
  {
    title: "Smarter Business Operations with automated systems by Devereux Team",
    text: "We were looking for ways to simplify our operations, and Devereux Digitals helped us explore practical AI automation solutions. Their understanding of technology and business processes was impressive.",
    name: "Aurelian",
    country: "US",
    date: "2026-12-15",
    stars: 5,
    service: "AI Agents & Business Automation",
    url: "https://www.trustpilot.com/reviews/6b208b789214b7e61c3de5a1",
  },
  {
    title: "Great Quality and Fast Delivery",
    text: "They delivered my website to me before the agreed date of submission, and the website was the best I could ever imagine.",
    name: "Aiden Sinclair",
    country: "US",
    date: "2026-11-24",
    stars: 5,
    service: "Web Design & Development",
    url: "https://www.trustpilot.com/reviews/6b05ba059ab07b2f31fd2a18",
  },
];
