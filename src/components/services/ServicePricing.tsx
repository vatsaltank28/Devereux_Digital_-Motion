import Link from "next/link";
import type { ServicePricing as Pricing } from "@/data/pricing";
import { ServicePlans } from "./ServicePlans";

/** Pricing section on a service page. The same cards appear on /pricing. */
export function ServicePricing({ pricing, slug, serviceTitle }: { pricing: Pricing; slug: string; serviceTitle: string }) {
  return (
    <section id="pricing" aria-labelledby="service-pricing-title" className="section-tight border-t border-line">
      <div className="wrap-wide">
        <p className="pill">Pricing</p>
        <h2 id="service-pricing-title" className="t-h2 mt-4">{serviceTitle} pricing</h2>
        <p className="t-body mb-8 mt-4 max-w-[44rem]">Clear starting prices, simple monthly packages, or a quote shaped around you. All prices in USD.</p>
        <ServicePlans pricing={pricing} slug={slug} />
        <p className="price-note mt-3">Prices shown are starting estimates in USD. Final costs depend on project requirements. Domain registration, hosting, third party subscriptions, API usage and advertising spend are charged separately where applicable.</p>
        <Link href="/pricing" className="link-arrow mt-4 inline-flex min-h-11 items-center">Compare all service prices</Link>
      </div>
    </section>
  );
}
