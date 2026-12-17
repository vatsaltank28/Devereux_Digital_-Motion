import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/motion/Reveal";
import { BookAuditLink } from "@/components/ui/BookAuditLink";
import { ArrowRight, CheckIcon } from "@/components/ui/Icons";

const points = [
  { t: "Completely free", d: "A focused 10-minute conversation about your project." },
  { t: "Flexible scheduling", d: "Pick any slot that suits you, across time zones." },
  { t: "No obligation", d: "Honest advice you can act on, whether or not we work together." },
];

const paths = [
  { id: "general", t: "General Digital Project", d: "Websites, stores, marketing, video or branding." },
  { id: "ai", t: "AI & Automation", d: "Agents, workflows, lead generation or CRM." },
];

/** Homepage free discovery session block, after pricing. Both paths use the same booking page. */
export function BookAudit() {
  return (
    <section id="free-audit" aria-labelledby="audit-title" className="section scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <div className="relative isolate overflow-hidden rounded-3xl border border-line-strong p-6 sm:p-10 lg:p-14">
          <div aria-hidden="true" className="cta-glow absolute inset-0 -z-10 opacity-80" />
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <SectionLabel>Free audit</SectionLabel>
              <h2 id="audit-title" className="t-h2 mt-6 max-w-[20ch]">Not Sure Where to Start? Let’s Find the Right Solution.</h2>
              <p className="t-lead mt-6 max-w-[34rem]">
                Book a complimentary 10-minute discovery session. We’ll discuss your project, identify opportunities and help you understand the best next steps.
              </p>
              <p className="mt-8 text-sm font-semibold text-subtle">Choose a consultation</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {paths.map((p) => (
                  <BookAuditLink key={p.id} className="audit-path" location={`home-audit-${p.id}`}>
                    <span className="min-w-0">
                      <span className="block font-display font-semibold">{p.t}</span>
                      <span className="mt-1 block text-sm text-muted">{p.d}</span>
                    </span>
                    <ArrowRight className="shrink-0" />
                  </BookAuditLink>
                ))}
              </div>
            </div>
            <Reveal className="lg:col-span-5">
              <ul className="space-y-4">
                {points.map((p) => (
                  <li key={p.t} className="flex gap-4 rounded-2xl border border-line bg-bg/60 p-5">
                    <span className="mt-0.5 text-accent-bright"><CheckIcon /></span>
                    <span>
                      <span className="block font-display font-semibold">{p.t}</span>
                      <span className="mt-1 block text-muted">{p.d}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
