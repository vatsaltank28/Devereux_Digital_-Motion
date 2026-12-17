import { BookAuditLink } from "@/components/ui/BookAuditLink";
import Link from "next/link";
import { homeStage } from "@/data/stage";
import { ArrowRight } from "@/components/ui/Icons";
import { HeroShowcase } from "./HeroShowcase";

/** Landing hero: one clear promise, two actions and real work. Server rendered with CSS-only motion. */
export function HomeHero() {
  const { services } = homeStage;
  return (
    <section aria-labelledby="hero-title" className="home-hero relative isolate overflow-hidden">
      <div aria-hidden="true" className="home-hero-grid" />
      <div aria-hidden="true" className="home-hero-glow" />

      <div className="wrap-wide grid items-center gap-10 pb-14 pt-[calc(var(--header-h)+2.5rem)] lg:grid-cols-12 lg:gap-8 lg:pb-20 lg:pt-[calc(var(--header-h)+4rem)]">
        <div className="lg:col-span-6">
          <p className="home-eyebrow">
            <span className="home-eyebrow-brand">Devereux Digitals</span>
            <span aria-hidden="true" className="home-eyebrow-sep" />
            <span>Digital Solutions Agency</span>
          </p>
          <h1 id="hero-title" className="mt-6 font-display text-[clamp(2.1rem,1.35rem+2.7vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.04em]">
            <span className="block">Building Digital Experiences.</span> <span className="block">Automating Business Operations.</span> <span className="home-accent-text block">Driving Growth.</span>
          </h1>
          <p className="t-lead mt-6 max-w-[35rem]">
            Devereux Digitals helps businesses, brands, creators and startups build powerful digital platforms, implement intelligent AI solutions and accelerate growth through strategic digital services.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/contact" className="btn btn-primary">
              <span>Start a Project</span>
              <ArrowRight />
            </Link>
            <Link href="/work" className="btn btn-secondary">
              Explore Our Work
            </Link>
            <BookAuditLink className="link-arrow inline-flex min-h-11 items-center justify-center sm:ml-2" location="hero">Book a Free Audit</BookAuditLink>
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
