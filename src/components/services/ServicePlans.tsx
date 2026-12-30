"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { ServicePricing } from "@/data/pricing";
import { cn } from "@/lib/cn";
import { PlanCard, usd } from "./PlanCard";
import "@/styles/plans.css";

/** One service's packages: the one off starting price, three monthly packages, then a custom quote with optional add ons. */
export function ServicePlans({ pricing, slug }: { pricing: ServicePricing; slug: string }) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [addOns, setAddOns] = useState<string[]>([]);

  const contact = (pkg: string, extra: string[] = []) => {
    const q = new URLSearchParams({ service: slug, package: pkg });
    if (extra.length) q.set("addons", extra.join("|"));
    return `/contact?${q}`;
  };
  const toggle = (a: string) => setAddOns((cur) => (cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]));
  const { starting, monthly, custom } = pricing;

  return (
    <>
      <ul className="pc-grid pc-grid--four">
        <PlanCard name={starting.label} pre="One off, starting at" price={starting.price} text={starting.description} features={[]} href={contact(`${starting.label} (from ${usd(starting.price)})`)} cta="Get started" />
        {monthly.map((p) => (
          <PlanCard key={p.name} name={p.name} pre="Monthly package" price={p.price} per="/month" features={p.features} href={contact(`${p.name} monthly package (${usd(p.price)}/month)`)} recommended={p.name === "Growth"} />
        ))}
      </ul>

      <div className="pc-custom">
        <div>
          <h3 className="pc-name">Custom quote</h3>
          <p className="mt-3 font-semibold">{custom[0]}</p>
          <p className="mt-2 text-muted">{custom[1]}</p>
        </div>
        <div>
          <div className="addons">
            <button type="button" aria-expanded={open} aria-controls={`${uid}-addons`} onClick={() => setOpen((o) => !o)} className="addons-toggle">
              <span className="flex flex-wrap items-center gap-2">
                View Optional Add ons
                {addOns.length > 0 && <span className="addons-count">{addOns.length} selected</span>}
              </span>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={cn("shrink-0 transition-transform duration-300", open && "rotate-180")}>
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <div id={`${uid}-addons`} hidden={!open}>
              <fieldset className="addons-list">
                <legend className="price-note px-4 pt-3">Select any add ons you’d like included in your quote.</legend>
                {pricing.addOns.map((a) => (
                  <label key={a} className="addon">
                    <input type="checkbox" checked={addOns.includes(a)} onChange={() => toggle(a)} />
                    <span aria-hidden="true" className="addon-dot" />
                    <span>{a}</span>
                  </label>
                ))}
              </fieldset>
            </div>
          </div>
          <Link href={contact("Custom quote", addOns)} className="btn btn-primary mt-4 w-full">Request a Custom Quote</Link>
        </div>
      </div>

      <p className="price-note mt-5">{pricing.scopeNote} {pricing.separateCosts}</p>
    </>
  );
}
