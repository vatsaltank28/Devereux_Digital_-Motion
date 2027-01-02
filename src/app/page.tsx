import { HomeHero } from "@/components/home/HomeHero";
import { ClientMarquee } from "@/components/home/ClientMarquee";
import { PlatformMarquee } from "@/components/home/PlatformMarquee";
import { Challenges } from "@/components/home/Challenges";
import { HomeInsights } from "@/components/home/HomeInsights";
import { Positioning } from "@/components/home/Positioning";
import { FeaturedAi } from "@/components/home/FeaturedAi";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { HomeFAQ } from "@/components/home/HomeFAQ";
import { BookCall } from "@/components/home/BookCall";
import { HomeTeam } from "@/components/home/HomeTeam";
import { PublicReviews } from "@/components/ui/PublicReviews";
import { FinalCTA } from "@/components/home/FinalCTA";

/** Conversion path: promise, client logos, pick a challenge, services, AI, work, reviews, team, free call, insights, answers, action, platforms. */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <ClientMarquee />
      <Challenges />
      <Positioning />
      <FeaturedAi />
      <FeaturedWork />
      <PublicReviews featured />
      <HomeTeam />
      <BookCall />
      <HomeInsights />
      <HomeFAQ />
      <FinalCTA location="home-final-cta" />
      <PlatformMarquee />
    </>
  );
}
