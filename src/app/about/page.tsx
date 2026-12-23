import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";
import { FinalCTA } from "@/components/home/FinalCTA";
import { publishedServices } from "@/data/services";
import { allServiceGroups } from "@/data/nav";
import { howWeWork } from "@/data/home";
import { ProcessSteps } from "@/components/services/ProcessSteps";
import { LinkButton } from "@/components/ui/Button";
import { ctaLabels } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "About Devereux Digitals | Digital Solutions Agency",
  description:
    "Devereux Digitals is a digital solutions agency founded by Lorenzo Devereux, bringing creativity, technology and strategy together for businesses, brands and creators.",
  path: "/about",
});

/* Condensed from the client document "About Devereux Digitals". Facts are unchanged. */

const whoWeAre = [
  { title: "Creative & visual identity", body: "Brands, design systems and creative that make a business recognisable." },
  { title: "Websites & digital experiences", body: "Fast, accessible websites and stores built to convert." },
  { title: "Marketing & audience growth", body: "Campaigns, paid ads and content that bring the right people in." },
  { title: "AI & business automation", body: "Practical tools that remove repetitive work from how a team operates." },
  { title: "Video & digital content", body: "Video and content that tell the story across every channel." },
  { title: "Technology driven solutions", body: "Integrations and systems that connect the tools a business relies on." },
];

const founder = {
  name: "Lorenzo Devereux",
  role: "Founder & CEO, Devereux Digitals",
  expertise: ["Digital Strategy", "Technology", "Business Innovation", "Brand Growth", "Digital Platform Marketing", "Community Building"],
};

const founderPoints = [
  { title: "Strategy first", body: "Every engagement begins with understanding the goal, the audience and what success should look like." },
  { title: "Clear ownership", body: "A single point of contact from first conversation to launch and beyond." },
  { title: "Built to last", body: "Work that is clear to manage, measurable and ready to grow with you." },
];

const principles = [
  { title: "Purpose", body: "Digital solutions should solve real problems rather than introduce unnecessary complexity." },
  { title: "Clarity", body: "Clear communication, honest expectations and plain language at every stage." },
  { title: "Craft", body: "Every touchpoint, interaction and deliverable contributes to the overall experience." },
  { title: "Accountability", body: "We say what we will do, agree it in writing and own the result." },
  { title: "Progress", body: "Digital experiences should evolve as businesses, technologies and customer expectations change." },
];

const capabilities = allServiceGroups.map((g) => ({
  title: g.title,
  items: g.slugs.flatMap((slug) => publishedServices.filter((s) => s.slug === slug)),
}));

export default function AboutPage() {
  return (
    <>
      <PageHero
        label="About us"
        title="More than digital services. A partner in what’s next."
        description="At Devereux Digitals, we bring together creative thinking, modern technology and strategic execution to help businesses, brands, creators and startups turn ideas into meaningful digital experiences."
        trail={[{ name: "Home", href: "/" }, { name: "About Us" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <LinkButton href="/contact" arrow location="about-hero" className="max-sm:w-full">{ctaLabels.startProject}</LinkButton>
          <LinkButton href="/work" variant="secondary" location="about-hero-work" className="max-sm:w-full">Explore Our Work</LinkButton>
        </div>
      </PageHero>

      <section aria-labelledby="who-title" className="section-tight border-t border-line">
        <div className="wrap-wide grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionLabel>Who we are</SectionLabel>
            <SplitHeading id="who-title" className="t-h2 mt-5 max-w-[16ch]">
              Where creativity meets technology and strategy.
            </SplitHeading>
            <Reveal>
              <p className="mt-6 max-w-[32rem] text-muted">
                We are a multidisciplinary agency. Each capability works on its own when that is all you need, and they work together when a project calls for more, under one team and one standard of delivery.
              </p>
            </Reveal>
          </div>
          <dl className="about-standards-list about-who lg:col-span-7">
            {whoWeAre.map((w) => (
              <div key={w.title}>
                <dt>{w.title}</dt>
                <dd>{w.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="team" aria-labelledby="founder-title" className="section-tight scroll-mt-[var(--header-h)] border-t border-line">
        <div className="wrap-wide grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1">
            <SectionLabel>Meet the team</SectionLabel>
            <SplitHeading id="founder-title" className="t-h2 mt-5 max-w-[18ch]">
              One partner for the whole digital picture.
            </SplitHeading>
            <Reveal>
              <p className="t-lead mt-6 max-w-[40rem]">
                Lorenzo Devereux founded Devereux Digitals after seeing how difficult it was for organizations to find dependable digital expertise in one place.
              </p>
              <p className="mt-5 max-w-[40rem] text-muted">
                Strategy, design, development and marketing too often sit with separate suppliers, leaving clients to coordinate the work and absorb the gaps between them. Devereux Digitals was established to bring those disciplines together under a single standard of delivery, for businesses, brands, creators, startups and online communities alike.
              </p>
              <dl className="founder-points">
                {founderPoints.map((p) => (
                  <div key={p.title}>
                    <dt>{p.title}</dt>
                    <dd>{p.body}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
          <Reveal className="lg:col-span-4 lg:row-start-1">
            <aside className="founder-card" aria-label="Founder profile">
              {/* Monogram until the client supplies a professional photograph of the founder. */}
              <div className="founder-photo">
                <span aria-hidden="true" className="founder-mono">LD</span>
              </div>
              <div className="founder-id">
                <p className="font-display text-xl font-semibold">{founder.name}</p>
                <p className="mt-1 text-sm text-muted">{founder.role}</p>
              </div>
              <ul className="founder-tags" aria-label="Areas of expertise">
                {founder.expertise.map((e) => (
                  <li key={e} className="best-for-label">{e}</li>
                ))}
              </ul>
            </aside>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="mission-title" className="section-tight border-t border-line">
        <div className="wrap-wide grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionLabel>Vision &amp; aims</SectionLabel>
            <SplitHeading id="mission-title" className="t-h2 mt-5 max-w-[14ch]">
              Making digital progress more accessible.
            </SplitHeading>
          </div>
          <Reveal className="lg:col-span-7">
            <p className="t-lead">
              Good digital tools should not be reserved for companies with large in house teams.
            </p>
            <p className="mt-5 max-w-[40rem] text-muted">
              Our aim is to help businesses, brands and creators use technology, design and marketing more effectively: explaining options in plain language, recommending only what serves the goal, and building work that a team can understand, manage and grow with.
            </p>
          </Reveal>
        </div>
      </section>

      <ProcessSteps steps={howWeWork.steps} label="Our approach" title="Understand first. Build with purpose." />

      <section aria-labelledby="standards-title" className="about-standards section-tight border-t border-line">
        <div className="wrap-wide grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionLabel>What we believe in</SectionLabel>
            <SplitHeading id="standards-title" className="t-h2 mt-5 max-w-[12ch]">
              The principles behind the work.
            </SplitHeading>
          </div>
          <dl className="standard-cards lg:col-span-8">
            {principles.map((s) => (
              <div key={s.title}>
                <dt>{s.title}</dt>
                <dd>{s.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="services-title" className="section-tight border-t border-line">
        <div className="wrap-wide grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionLabel>Our capabilities</SectionLabel>
            <SplitHeading id="services-title" className="t-h2 mt-5 max-w-[14ch]">
              Seven services, one team.
            </SplitHeading>
            <Link href="/services" className="link-arrow mt-6 inline-flex min-h-11 items-center text-sm">
              View all services
            </Link>
          </div>
          <div className="about-services lg:col-span-8">
            {capabilities.map((g) => (
              <div key={g.title}>
                <h3>{g.title}</h3>
                <ul>
                  {g.items.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`}>
                        {s.title}
                        <span aria-hidden="true">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCTA
        heading="Have something in mind? Let’s build what’s next."
        description="Whether you’re starting something new or looking to improve what already exists, we’d love to understand your vision."
        primaryLabel={ctaLabels.startProject}
        secondary={{ label: "Explore Our Work", href: "/work" }}
        location="about-final-cta"
      />
    </>
  );
}
