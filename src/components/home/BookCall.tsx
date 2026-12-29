import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/motion/Reveal";
import { BookCallLink } from "@/components/ui/BookCallLink";
import { RatingLine } from "@/components/ui/RatingLine";
import { ctaLabels } from "@/lib/site";
import { CheckIcon } from "@/components/ui/Icons";

const points = [
  { t: "Completely free", d: "A focused 15 minute call about your business." },
  { t: "Flexible scheduling", d: "Pick a time that suits you, in your own time zone." },
  { t: "No obligation", d: "Honest advice you can act on, whether or not we work together." },
];

/** Homepage free call block with one large button that opens Calendly. */
export function BookCall() {
  return (
    <section id="free-call" aria-labelledby="call-title" className="section scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <div className="relative isolate overflow-hidden rounded-3xl border border-line-strong p-6 sm:p-10 lg:p-14">
          <div aria-hidden="true" className="cta-glow absolute inset-0 -z-10 opacity-80" />
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <SectionLabel>Free call</SectionLabel>
              <h2 id="call-title" className="t-h2 mt-6 max-w-[20ch]">Not Sure Where to Start? Let’s Find the Right Solution.</h2>
              <p className="t-lead mt-6 max-w-[34rem]">
                Book a free 15 minute call. We’ll look at where you are now, identify opportunities and help you understand the best next steps.
              </p>
              <BookCallLink cta className="btn-call-lg mt-9 max-sm:w-full" location="home-call">{ctaLabels.call}</BookCallLink>
              <p className="mt-5 text-muted">Next step: pick a time that suits you.</p>
              <RatingLine className="mt-1" />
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
