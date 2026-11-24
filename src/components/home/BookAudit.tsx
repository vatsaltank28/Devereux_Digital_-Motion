import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/motion/Reveal";
import { BookAuditLink } from "@/components/ui/BookAuditLink";
import { ArrowRight, CheckIcon } from "@/components/ui/Icons";

const points = [
  { t: "10 minutes, completely free", d: "A focused call on your website, marketing and growth gaps." },
  { t: "Flexible scheduling", d: "Pick any slot that suits you, across time zones." },
  { t: "No obligation", d: "Honest advice you can act on, whether or not we work together." },
];

/** Homepage free audit block, between Services and the work / case studies. */
export function BookAudit() {
  return (
    <section id="free-audit" aria-labelledby="audit-title" className="section scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <div className="relative isolate overflow-hidden rounded-3xl border border-line-strong p-6 sm:p-10 lg:p-14">
          <div aria-hidden="true" className="cta-glow absolute inset-0 -z-10 opacity-80" />
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <SectionLabel>Free audit</SectionLabel>
              <h2 id="audit-title" className="t-h2 mt-6 max-w-[20ch]">Not sure what your business needs to grow?</h2>
              <p className="t-lead mt-6 max-w-[34rem]">
                Book a free 10-minute consultation. We will look at where you are today, spot the quickest wins and tell you
                exactly what we would do first.
              </p>
              <div className="mt-8">
                <BookAuditLink className="btn btn-primary max-sm:w-full" location="home-audit">
                  <span>Book a Free Audit</span>
                  <ArrowRight />
                </BookAuditLink>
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
