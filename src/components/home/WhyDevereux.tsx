import { SectionLabel } from "@/components/ui/SectionLabel";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ExpectList } from "@/components/services/WhatToExpect";
import { whyDevereux } from "@/data/home";

/** Why choose Devereux: a narrative column beside six numbered differentiators, then what to expect. */
export function WhyDevereux() {
  return (
    <section aria-labelledby="why-devereux-title" className="section-tight border-t border-line">
      <div className="wrap-wide grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="why-intro">
            <SectionLabel>Why Devereux</SectionLabel>
            <SplitHeading id="why-devereux-title" className="t-h2 mt-5 max-w-[14ch]">
              {whyDevereux.headline}
            </SplitHeading>
            <Reveal>
              <p className="t-lead mt-6 max-w-[30rem]">{whyDevereux.subhead}</p>
              <p className="mt-4 max-w-[32rem] text-muted">{whyDevereux.description}</p>
            </Reveal>
          </div>
        </div>

        <ol className="why-list lg:col-span-7">
          {whyDevereux.points.map((p, i) => (
            <li key={p.title}>
              <Reveal delay={Math.min(i, 3) * 0.04} className="why-row">
                <span aria-hidden="true" className="why-num">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="why-title">{p.title}</h3>
                  <p className="why-body">{p.description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="lg:col-span-12">
          <div className="why-expect">
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-subtle">What to expect</h3>
            <ExpectList className="mt-4" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
