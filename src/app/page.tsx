import { HomeHero } from "@/components/home/HomeHero";
import { ClientMarquee } from "@/components/home/ClientMarquee";
import { Positioning } from "@/components/home/Positioning";
import { FeaturedAi } from "@/components/home/FeaturedAi";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { HomeFAQ } from "@/components/home/HomeFAQ";
import { BookCall } from "@/components/home/BookCall";
import { FinalCTA } from "@/components/home/FinalCTA";

/** Conversion path: promise, what we do, AI, work, client logos, free call, answers, action. */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <Positioning />
      <FeaturedAi />
      <FeaturedWork />
      <ClientMarquee />
      <BookCall />
      <HomeFAQ />
      <FinalCTA location="home-final-cta" />
    </>
  );
}
