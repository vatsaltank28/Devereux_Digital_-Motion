import type { ProcessStep } from "@/data/types";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";

/** How a project runs. Set like a page of text: large step names, plain sentences, no badges, rails or labels. */
export function ProcessSteps({ steps, title = "Our process" }: { steps: ProcessStep[]; title?: string }) {
  return (
    <section id="process" aria-labelledby="process-steps-title" className="section-tight border-t border-line">
      <div className="wrap-wide">
        <SplitHeading id="process-steps-title" className="t-h2 max-w-[18ch]">
          {title}
        </SplitHeading>

        <ol className="mt-10 grid gap-9 md:mt-14 md:gap-12 lg:mt-20 lg:gap-14">
          {steps.map((s) => (
            <li key={s.title}>
              <Reveal className="grid gap-2.5 md:grid-cols-12 md:items-baseline md:gap-8">
                <h3 className="t-h3 md:col-span-5">{s.title}</h3>
                <p className="max-w-[34rem] text-[1.0625rem] leading-relaxed md:col-span-7 lg:col-span-6 lg:col-start-7 lg:text-lg">
                  {s.description}
                  {s.receive && <> {s.receive}</>}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
