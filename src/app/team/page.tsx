import type { Metadata } from "next";
import Image from "next/image";
import { buildMetadata } from "@/lib/seo";
import { team, type TeamMember } from "@/data/team";
import { PageHero } from "@/components/ui/PageHero";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { FinalCTA } from "@/components/home/FinalCTA";
import { ctaLabels } from "@/lib/site";
import "@/styles/team.css";

export const metadata: Metadata = buildMetadata({
  title: "Meet the Team",
  description: "Meet the people behind Devereux Digitals, a digital solutions agency founded by Lorenzo Devereux.",
  path: "/team",
  noindex: true,
});

const working = [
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

function Person({ name, role, photo }: TeamMember) {
  return (
    <li>
      <figure>
        <div className="team-photo">
          {photo
            ? <Image src={photo} alt={name} fill sizes="(max-width: 640px) 45vw, 20rem" className="object-cover" />
            : <span aria-hidden="true">{name.split(" ").map((w) => w[0]).join("")}</span>}
        </div>
        <figcaption><b>{name}</b><span>{role}</span></figcaption>
      </figure>
    </li>
  );
}

function OpenSlot() {
  return (
    <li>
      <div className="team-photo is-open">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><circle cx="12" cy="8.5" r="4" /><path d="M4 21c.6-4.4 3.8-6.5 8-6.5s7.4 2.1 8 6.5" /></svg>
      </div>
      <p className="team-soon">Profile coming soon</p>
    </li>
  );
}

export default function TeamPage() {
  return (
    <>
      <PageHero
        label="Meet the team"
        title="The people behind your project."
        description="Creative thinking, modern technology and strategic execution, brought together under one team and one standard of delivery."
        trail={[{ name: "Home", href: "/" }, { name: "Meet the Team" }]}
      />

      <section aria-label="Team members" className="section-tight border-t border-line">
        <div className="wrap-wide">
          {team.map((g) => (
            <div key={g.title} className="team-group">
              <h2 className="t-h3">{g.title}</h2>
              <ul className="team-grid">
                {g.people.length > 0 ? g.people.map((p) => <Person key={p.name} {...p} />) : [0, 1].map((i) => <OpenSlot key={i} />)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="working-title" className="section-tight border-t border-line">
        <div className="wrap-wide">
          <SectionLabel>Working with us</SectionLabel>
          <h2 id="working-title" className="t-h2 mt-4 max-w-[20ch]">What working with our team looks like.</h2>
          <dl className="team-cards mt-8">
            {working.map((w) => <div key={w.title}><dt>{w.title}</dt><dd>{w.body}</dd></div>)}
          </dl>
        </div>
      </section>

      <section id="founder" aria-labelledby="founder-title" className="section-tight scroll-mt-[var(--header-h)] border-t border-line">
        <div className="wrap-wide grid gap-6 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionLabel>Our founder</SectionLabel>
            <h2 id="founder-title" className="t-h2 mt-4 max-w-[18ch]">One partner for the whole digital picture.</h2>
          </div>
          <div className="lg:col-span-7">
            <p className="t-lead">Lorenzo Devereux founded Devereux Digitals after seeing how difficult it was for organizations to find dependable digital expertise in one place.</p>
            <p className="mt-5 max-w-[40rem] text-muted">Strategy, design, development and marketing too often sit with separate suppliers, leaving clients to coordinate the work and absorb the gaps between them. Devereux Digitals was established to bring those disciplines together under a single standard of delivery, for businesses, brands, creators, startups and online communities alike.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="standards-title" className="section-tight border-t border-line">
        <div className="wrap-wide grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionLabel>What we believe in</SectionLabel>
            <h2 id="standards-title" className="t-h2 mt-4 max-w-[12ch]">The principles behind the work.</h2>
          </div>
          <dl className="standard-cards lg:col-span-8">
            {principles.map((s) => <div key={s.title}><dt>{s.title}</dt><dd>{s.body}</dd></div>)}
          </dl>
        </div>
      </section>

      <FinalCTA heading="Work with our team." description="Whether you’re starting something new or looking to improve what already exists, we’d love to understand your vision." primaryLabel={ctaLabels.startProject} location="team-final-cta" />
    </>
  );
}
