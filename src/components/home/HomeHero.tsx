import { BookCallLink } from "@/components/ui/BookCallLink";
import { RatingLine } from "@/components/ui/RatingLine";
import Link from "next/link";
import { homeStage } from "@/data/stage";
import { ctaLabels } from "@/lib/site";
import { ArrowRight } from "@/components/ui/Icons";
import { HeroShowcase } from "./HeroShowcase";

/** Landing hero: one clear promise, one main action and real work. Server rendered with CSS-only motion. */
export function HomeHero() {
  const { services } = homeStage;
  return (
    <section aria-labelledby="hero-title" className="home-hero relative isolate overflow-hidden">
      <div aria-hidden="true" className="home-hero-grid" />
      <div aria-hidden="true" className="home-hero-glow" />

      <div className="wrap-wide grid items-center gap-10 pb-14 pt-[calc(var(--header-h)+2.5rem)] lg:grid-cols-12 lg:gap-8 lg:pb-20 lg:pt-[calc(var(--header-h)+4rem)]">
        <div className="lg:col-span-6">
          <h1 id="hero-title" className="font-display text-[clamp(2rem,1.3rem+2.3vw,3.35rem)] font-semibold leading-[1.06] tracking-[-0.04em]">
            We build the digital experiences, technology and growth systems behind <span className="home-accent-text">ambitious brands.</span>
          </h1>
          <p className="hero-lead mt-6 max-w-[35rem]">
            We help businesses, brands, creators and startups build, launch and scale through design, development, marketing and intelligent automation.
          </p>
          <p className="mt-4 text-[0.95rem] font-semibold">Serving businesses and brands globally</p>
          <div className="mt-8">
            <BookCallLink cta className="max-sm:w-full" location="hero">{ctaLabels.call}</BookCallLink>
            <p className="mt-4 text-muted max-sm:text-center">Next step: pick a time for your free call.</p>
            <RatingLine className="max-sm:w-full max-sm:justify-center" />
            <div className="mt-3 flex flex-wrap gap-x-7 gap-y-1 max-sm:justify-center">
              <Link href="/contact" className="link-arrow inline-flex min-h-11 items-center">Start a Project <ArrowRight /></Link>
              <Link href="/work" className="link-arrow inline-flex min-h-11 items-center">Explore Our Work <ArrowRight /></Link>
            </div>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-6">
          <HeroShowcase />
        </div>
      </div>

      <nav className="home-ticker border-t border-line" aria-label={services.title}>
        <div className="home-ticker-track">
          {[0, 1].map((dup) => (
            <ul key={dup} className="home-ticker-row" aria-hidden={dup === 1 || undefined}>
              {services.items.map((s) => (
                <li key={s.title}>
                  <Link href={s.href} tabIndex={dup === 1 ? -1 : undefined}>{s.title}</Link>
                  <span aria-hidden="true" className="home-ticker-sep">✦</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </nav>
    </section>
  );
}
