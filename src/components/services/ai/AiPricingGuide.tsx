import { getPricing } from "@/data/pricing";
import { aiSolutions, getSolution, solutionHref } from "@/data/aiSolutions";
import { SectionLabel } from "@/components/ui/SectionLabel";
import Link from "next/link";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

const support = [
  { t: "Workflows covered", d: "The automations we built for you, listed by name in your proposal." },
  { t: "Monitoring", d: "We check that your workflows are running and look into failures. Higher plans include closer monitoring and regular performance checks." },
  { t: "Response", d: "Technical support is included on every plan, with priority support on Growth and Professional. Response times are confirmed in your proposal." },
  { t: "Changes", d: "Starter covers troubleshooting. Growth adds minor adjustments. Professional adds ongoing improvements." },
  { t: "Additional development", d: "New workflows, new integrations and larger changes are quoted separately before any work starts." },
];

/** Explains how the three kinds of AI pricing differ. Figures come from the pricing and solution data. */
export function AiPricingGuide() {
  const price = getPricing("ai-business-solutions")!;
  const voice = getSolution("ai-voice-agents")!.pricing;
  const plans = voice.kind === "monthly" ? voice : null;
  const builds = aiSolutions.flatMap((s) => (s.pricing.kind === "build" ? [{ slug: s.slug, title: s.title, from: s.pricing.from }] : []));
  const list = (n: number[]) => n.map(usd).join(" / ");
  return (
    <section aria-labelledby="ai-guide-title" className="ai-section border-t border-line">
      <div className="wrap-wide">
        <SectionLabel>How pricing works</SectionLabel>
        <h2 id="ai-guide-title" className="t-h2 mt-5 max-w-[20ch]">Three kinds of cost, kept separate.</h2>
        <ul className="ai-guide mt-10">
          <li>
            <h3 className="t-h4">One off build</h3>
            <p className="sp-price">From {usd(price.starting.price)}</p>
            <p className="mt-3 text-muted">Paid once. {usd(price.starting.price)} covers one simple workflow between supported tools. Larger builds start higher:</p>
            <ul className="mt-4 grid gap-2 text-[0.95rem]">
              {builds.map((b) => (
                <li key={b.slug} className="flex justify-between gap-4"><Link href={solutionHref(b.slug)} className="underline underline-offset-4">{b.title}</Link><span className="font-semibold tabular-nums">{usd(b.from)}</span></li>
              ))}
            </ul>
          </li>
          <li>
            <h3 className="t-h4">Monthly support</h3>
            <p className="sp-price">{list(price.monthly.map((m) => m.price))}</p>
            <p className="mt-3 text-muted">Optional, after a build. Keeps your automations monitored, maintained and up to date. It does not include the build itself.</p>
          </li>
          {plans && (
            <li>
              <h3 className="t-h4">Voice and chat agent plans</h3>
              <p className="sp-price">{list(plans.plans.map((x) => x.price))}</p>
              <p className="mt-3 text-muted">A monthly plan for running an agent, with a set number of minutes, plus a one time {usd(plans.setup)} setup fee. Monthly support is a separate package.</p>
              <Link href={`${solutionHref("ai-voice-agents")}#pricing`} className="sc-link mt-5">Compare agent plans <span aria-hidden="true">→</span></Link>
            </li>
          )}
        </ul>
        <h3 className="t-h4 mt-12">What monthly support covers</h3>
        <dl className="ai-terms mt-5">
          {support.map((x) => <div key={x.t}><dt>{x.t}</dt><dd>{x.d}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
