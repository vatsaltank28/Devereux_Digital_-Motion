import { positioning } from "@/data/positioning";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { PositioningCards } from "./PositioningCards";

/** Homepage overview of all seven services in three groups: Automate, Build, Grow. */
export function Positioning() {
  return (
    <section id="services" aria-labelledby="positioning-title" className="section-tight scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <div className="text-center">
        <SectionLabel>Our services</SectionLabel>
        <h2 id="positioning-title" className="t-h2 mt-4">Automate. Build. Grow.</h2>
        <p className="mt-4 text-muted">A complete digital partner for your business.</p>
        </div>
        <PositioningCards groups={positioning} />
      </div>
    </section>
  );
}
