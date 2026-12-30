import { HomeHero } from "@/components/home/HomeHero";
import { ClientMarquee } from "@/components/home/ClientMarquee";
import { Challenges } from "@/components/home/Challenges";
import { HomeInsights } from "@/components/home/HomeInsights";
import { Positioning } from "@/components/home/Positioning";
import { FeaturedAi } from "@/components/home/FeaturedAi";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { HomeFAQ } from "@/components/home/HomeFAQ";
import { BookCall } from "@/components/home/BookCall";
import { FacebookReviews } from "@/components/ui/FacebookReviews";
import { FinalCTA } from "@/components/home/FinalCTA";

/** Conversion path: promise, pick a challenge, services, AI, work, client logos, reviews, free call, insights, answers, action. */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <Challenges />
      <Positioning />
      <FeaturedAi />
      <FeaturedWork />
      <ClientMarquee />
      <FacebookReviews limit={3} />
      <BookCall />
      <HomeInsights />
      <HomeFAQ />
      <FinalCTA location="home-final-cta" />
    </>
  );
}
