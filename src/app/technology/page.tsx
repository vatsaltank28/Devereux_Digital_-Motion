import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { LinkButton } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";
import { FinalCTA } from "@/components/home/FinalCTA";
import { ctaLabels } from "@/lib/site";
import { toolCategories } from "@/data/technology";

export const metadata: Metadata = buildMetadata({
  title: "Technology & Tools",
  description:
    "The development platforms, AI and automation tools, marketing platforms and creative software Devereux Digitals uses to design, build and grow digital experiences.",
  path: "/technology",
});

export default function TechnologyPage() {
  return (
    <>
      <PageHero
        label="Technology & Tools"
        title="Technology that brings ideas to life."
        description="We combine modern development technologies, creative platforms and intelligent business tools to create digital experiences that work beautifully and perform reliably."
        trail={[{ name: "Home", href: "/" }, { name: "Technology" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <LinkButton href="/contact" arrow location="technology-hero" className="max-sm:w-full">
            {ctaLabels.startProject}
          </LinkButton>
          <LinkButton href="/services" variant="secondary" location="technology-hero-services" className="max-sm:w-full">
            {ctaLabels.explore}
          </LinkButton>
        </div>
      </PageHero>

      {toolCategories.map((c, i) => (
        <section key={c.id} aria-labelledby={`tech-${c.id}`} className="section-tight border-t border-line">
          <div className="wrap-wide grid gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionLabel>{String(i + 1).padStart(2, "0")}</SectionLabel>
              <SplitHeading id={`tech-${c.id}`} className="t-h3 mt-5 max-w-[16ch]">
                {c.title}
              </SplitHeading>
              <Reveal>
                <p className="mt-4 max-w-[26rem] text-muted">{c.role}</p>
              </Reveal>
            </div>
            <Reveal className="lg:col-span-8">
              <ul className="tech-grid" aria-label={`${c.title} tools`}>
                {c.tools.map((t) => (
                  <li key={t.name} className="tech-tile">
                    <span aria-hidden="true" className="tech-mark">
                      {t.logo ? (
                        t.mono ? (
                          <span className="tech-logo" style={{ WebkitMaskImage: `url(${t.logo})`, maskImage: `url(${t.logo})` }} />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element -- tiny static brand marks, no optimisation needed
                          <img src={t.logo} alt="" width={22} height={22} className="tech-img" loading="lazy" />
                        )
                      ) : (
                        t.abbr
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display font-semibold">{t.name}</span>
                      <span className="block text-sm text-muted">{t.note}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      ))}

      <section aria-label="Note on trademarks" className="border-t border-line py-8">
        <p className="wrap-wide text-sm text-subtle">
          Devereux Digitals is an independent agency. Product names belong to their owners and do not imply a partnership or endorsement.
        </p>
      </section>

      <FinalCTA
        heading="Have something in mind? Let’s build it."
        description="Tell us what you want to achieve and we will recommend the right tools for the job."
        primaryLabel={ctaLabels.startProject}
        secondary={{ label: "Explore Our Work", href: "/work" }}
        location="technology-final-cta"
      />
    </>
  );
}
