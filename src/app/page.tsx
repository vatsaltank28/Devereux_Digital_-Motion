import { HomeHero } from "@/components/home/HomeHero";
import { ClientMarquee } from "@/components/home/ClientMarquee";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { FeaturedAi } from "@/components/home/FeaturedAi";
import { PricingOverview } from "@/components/home/PricingOverview";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { CapabilityStats } from "@/components/home/CapabilityStats";
import { WhyDevereux } from "@/components/home/WhyDevereux";
import { ProcessSteps } from "@/components/services/ProcessSteps";
import { FeaturedReview } from "@/components/home/FeaturedReview";
import { TrustpilotReviews } from "@/components/home/TrustpilotReviews";
import { HomeFAQ } from "@/components/home/HomeFAQ";
import { BookAudit } from "@/components/home/BookAudit";
import { FinalCTA } from "@/components/home/FinalCTA";
import { howWeWork } from "@/data/home";

/** Conversion path: promise, trust, services, AI, work, proof, reasons, process, reviews, pricing, answers, action. */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <ClientMarquee />
      <ServicesGrid />
      <FeaturedAi />
      <FeaturedWork />
      <CapabilityStats />
      <WhyDevereux />
      <ProcessSteps steps={howWeWork.steps} label="How we work" title="From first conversation to launch." />
      <TrustpilotReviews />
      <FeaturedReview />
      <PricingOverview />
      <BookAudit />
      <HomeFAQ />
      <FinalCTA location="home-final-cta" />
    </>
  );
}
