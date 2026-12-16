import { HomeHero } from "@/components/home/HomeHero";
import { ClientMarquee } from "@/components/home/ClientMarquee";
import { ServicesGrid } from "@/components/home/ServicesGrid";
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

/** Conversion path: promise, trust, services, work, proof, reasons, process, reviews, answers, action. */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <ClientMarquee />
      <ServicesGrid />
      <BookAudit />
      <FeaturedWork />
      <CapabilityStats />
      <WhyDevereux />
      <ProcessSteps steps={howWeWork.steps} label="How we work" title="From first conversation to launch." />
      <TrustpilotReviews />
      <FeaturedReview />
      <HomeFAQ />
      <FinalCTA
        heading="Let’s create something meaningful."
        description="Have a project in mind, a challenge to solve or an idea worth exploring? Let’s talk about how Devereux Digitals can help move it forward."
        primaryLabel="Talk With Us"
        secondary={{ label: "Explore Our Work", href: "/work" }}
        location="home-final-cta"
      />
    </>
  );
}
