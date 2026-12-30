import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { PublicReviews } from "@/components/ui/PublicReviews";
import { FinalCTA } from "@/components/home/FinalCTA";

export const metadata: Metadata = buildMetadata({
  title: "Client Reviews",
  description: "Read public Facebook and Trustpilot reviews from clients who have worked with Devereux Digitals on websites, marketing, AI automation and more.",
  path: "/reviews",
});

export default function ReviewsPage() {
  return (
    <>
      <PageHero
        label="Reviews"
        title="Client experiences. Real results."
        description="Discover what our clients have to say about working with Devereux Digitals."
        trail={[{ name: "Home", href: "/" }, { name: "Reviews" }]}
      />

      <PublicReviews />

      <FinalCTA
        heading="Have an idea worth building?"
        description="Let’s turn your vision into something real."
        primaryLabel="Start a Project"
        secondary={{ label: "See our work", href: "/work" }}
        location="reviews-final-cta"
      />
    </>
  );
}
