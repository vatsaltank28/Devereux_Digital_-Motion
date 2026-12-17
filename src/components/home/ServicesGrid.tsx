import { included } from "@/data/included";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { publishedServices } from "@/data/services";
import { projectsForService } from "@/data/portfolio";
import { ServiceExplorer } from "./ServiceExplorer";

/** Only the fields the explorer needs reach the client bundle. */
const items = [...publishedServices]
  .sort((a, b) => Number(b.slug === "ai-business-solutions") - Number(a.slug === "ai-business-solutions"))
  .map((s) => ({
  slug: s.slug,
  title: s.title,
  description: s.shortDescription,
  bestFor: s.bestFor,
  deliverables: (included[s.slug] ?? []).slice(0, 8),
  examples: projectsForService(s.slug).slice(0, 2).map((p) => ({ slug: p.slug, title: p.title })),
}));

export function ServicesGrid() {
  return (
    <section id="services" aria-labelledby="services-title" className="section scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <div className="mb-7 max-w-[46rem] md:mb-10">
          <SectionLabel>Services</SectionLabel>
          <h2 id="services-title" className="t-h2 mt-4">Everything You Need to Build, Automate and Grow Digitally.</h2>
          <p className="t-body mt-4">From digital experiences and creative execution to AI-powered systems and marketing, we bring together the expertise needed to turn ideas into effective digital solutions.</p>
        </div>
        <ServiceExplorer services={items} />
      </div>
    </section>
  );
}
