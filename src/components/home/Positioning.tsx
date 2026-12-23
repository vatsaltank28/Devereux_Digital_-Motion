import { positioning } from "@/data/positioning";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { PositioningCards } from "./PositioningCards";

/** Homepage overview of all seven services in three groups: Automate, Build, Grow. */
export function Positioning() {
  return (
    <section id="services" aria-labelledby="positioning-title" className="section-tight scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <SectionLabel>What we do</SectionLabel>
        <h2 id="positioning-title" className="t-h2 mt-4 max-w-[22ch]">Three ways we help your business move forward.</h2>
        <p className="mt-4 max-w-[38rem] text-muted">Choose one to see the services inside it.</p>
        <PositioningCards groups={positioning} />
      </div>
    </section>
  );
}
