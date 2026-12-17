import Link from "next/link";
import { publishedServices } from "@/data/services";
import { getPricing } from "@/data/pricing";
import { SectionLabel } from "@/components/ui/SectionLabel";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const ways = [
  { t: "One-off project", d: "A defined piece of work with an agreed scope, timeline and price. Starts with a deposit." },
  { t: "Monthly package", d: "Starter, Growth or Professional support that runs month to month." },
  { t: "Custom quote", d: "Several services or something larger, priced around your requirements." },
];

/** Homepage pricing summary. Every figure is read from the same data as the service pages. */
export function PricingOverview() {
  const rows = publishedServices.flatMap((s) => {
    const p = getPricing(s.slug);
    return p ? [{ slug: s.slug, title: s.title, from: p.starting, monthly: p.monthly[0]!.price }] : [];
  });
  return (
    <section id="pricing" aria-labelledby="home-pricing-title" className="section-tight scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <SectionLabel>Pricing &amp; engagement</SectionLabel>
        <h2 id="home-pricing-title" className="t-h2 mt-4 max-w-[20ch]">Choose how you want to work with us.</h2>
        <dl className="home-ways mt-8">
          {ways.map((w) => <div key={w.t}><dt>{w.t}</dt><dd>{w.d}</dd></div>)}
        </dl>
        <ul className="home-prices mt-10">
          {rows.map((r) => (
            <li key={r.slug}>
              <Link href={`/services/${r.slug}#pricing`} className="home-price">
                <span className="home-price-name">{r.title}</span>
                <span className="home-price-cell"><b>From {usd(r.from.price)}</b><span>{r.from.label}</span></span>
                <span className="home-price-cell"><b>From {usd(r.monthly)}/month</b><span>Monthly package</span></span>
                <span aria-hidden="true" className="home-price-go">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="price-note mt-5">Starting estimates in USD. Your proposal confirms the final price. Advertising spend, hosting and third party subscriptions are separate.</p>
      </div>
    </section>
  );
}
