import { HomeHero } from "@/components/home/HomeHero";
import { ClientMarquee } from "@/components/home/ClientMarquee";
import { Positioning } from "@/components/home/Positioning";
import { FeaturedAi } from "@/components/home/FeaturedAi";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { ProcessSteps } from "@/components/services/ProcessSteps";
import { FeaturedReview } from "@/components/home/FeaturedReview";
import { TrustpilotReviews } from "@/components/home/TrustpilotReviews";
import { HomeFAQ } from "@/components/home/HomeFAQ";
import { BookAudit } from "@/components/home/BookAudit";
import { FinalCTA } from "@/components/home/FinalCTA";
import { howWeWork } from "@/data/home";

/** Conversion path: promise, trust, what we do, AI, work, process, reviews, free audit, answers, action. */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <ClientMarquee />
      <Positioning />
      <FeaturedAi />
      <FeaturedWork />
      <ProcessSteps steps={howWeWork.steps} label="How we work" title="From first conversation to launch." />
      <TrustpilotReviews />
      <FeaturedReview />
      <BookAudit />
      <HomeFAQ />
      <FinalCTA location="home-final-cta" />
    </>
  );
}
