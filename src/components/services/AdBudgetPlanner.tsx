"use client";

import { useId, useRef, useState } from "react";
import { breakEven, type BudgetInput, type SaleType } from "@/data/adBudget";
import type { MonthlyPackage } from "@/data/pricing";
import { LinkButton } from "@/components/ui/Button";
import { track } from "@/lib/analytics";
import "@/styles/solutions.css";

const usd = (n: number) => `$${(n < 100 && n % 1 ? n.toFixed(2) : Math.round(n).toLocaleString("en-US"))}`;
const TYPES: { id: SaleType; label: string }[] = [{ id: "direct", label: "Sell online" }, { id: "enquiry", label: "Win enquiries" }];
const START: Record<SaleType, Omit<BudgetInput, "type" | "spend" | "fee">> = {
  direct: { sale: 60, margin: 50, repeat: 1, win: 25 },
  enquiry: { sale: 1500, margin: 50, repeat: 1, win: 25 },
};
const MAX_SALE: Record<SaleType, { max: number; step: number; min: number }> = { direct: { min: 10, max: 500, step: 5 }, enquiry: { min: 100, max: 10000, step: 100 } };

/** What a campaign has to achieve to pay for itself. Plain arithmetic on the visitor's numbers; nothing is stored or sent. */
export function AdBudgetPlanner({ plans }: { plans: MonthlyPackage[] }) {
  const uid = useId();
  const used = useRef(false);
  const [v, setV] = useState<BudgetInput>({ type: "direct", ...START.direct, spend: 1000, fee: 0 });
  const set = (change: Partial<BudgetInput>) => {
    if (!used.current) track("planner_use", { location: "paid-advertising" });
    used.current = true;
    setV((cur) => ({ ...cur, ...change }));
  };
  const r = breakEven(v);
  const range = MAX_SALE[v.type];

  const slider = (key: "sale" | "margin" | "repeat" | "win" | "spend", label: string, help: string, min: number, max: number, step: number, show: (n: number) => string) => (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={`${uid}-${key}`} className="font-semibold">{label}</label>
        <span className="sc-val" aria-hidden="true">{show(v[key])}</span>
      </div>
      <input id={`${uid}-${key}`} type="range" min={min} max={max} step={step} value={v[key]} aria-valuetext={show(v[key])} aria-describedby={`${uid}-${key}-help`} onChange={(e) => set({ [key]: Number(e.target.value) })} style={{ "--p": `${((v[key] - min) / (max - min)) * 100}%` } as React.CSSProperties} />
      <p id={`${uid}-${key}-help`} className="text-sm text-muted">{help}</p>
    </div>
  );

  return (
    <div className="sc bp">
      <div className="grid gap-6">
        <div role="group" aria-label="How you make a sale" className="bp-types">
          {TYPES.map((t) => <button key={t.id} type="button" aria-pressed={v.type === t.id} onClick={() => { if (t.id !== v.type) set({ type: t.id, ...START[t.id] }); }}>{t.label}</button>)}
        </div>
        {slider("sale", "Average sale", "What a customer pays you, on average, each time.", range.min, range.max, range.step, usd)}
        {slider("margin", "Left after costs", "The share you keep after stock, delivery or labour.", 5, 100, 5, (n) => `${n}%`)}
        {slider("repeat", "Purchases per customer", "How many times one customer usually buys.", 1, 12, 1, (n) => (n === 1 ? "Once" : `${n} times`))}
        {v.type === "enquiry" && slider("win", "Enquiries you win", "Out of 100 enquiries, how many become customers.", 5, 100, 5, (n) => `${n}%`)}
        {slider("spend", "Monthly ad budget", "Paid to the ad platform, not to us.", 100, 10000, 100, usd)}
        <div>
          <label htmlFor={`${uid}-fee`} className="font-semibold">Management, paid separately</label>
          <select id={`${uid}-fee`} value={v.fee} onChange={(e) => set({ fee: Number(e.target.value) })} className="field-input pr-select mt-2">
            <option value={0}>I run the ads myself</option>
            {plans.map((p) => <option key={p.name} value={p.price}>{`${p.name}, ${usd(p.price)} a month`}</option>)}
          </select>
        </div>
      </div>
      <div className="bp-out">
        <output htmlFor={["sale", "margin", "repeat", "win", "spend", "fee"].map((k) => `${uid}-${k}`).join(" ")} className="block">
          <span className="block text-muted">To break even, a month of ads needs to bring</span>
          <span className="bp-big">{r.customers.toLocaleString("en-US")} {r.customers === 1 ? "customer" : "customers"}</span>
          {r.enquiries !== null && <span className="block text-lg font-semibold">from {r.enquiries.toLocaleString("en-US")} {r.enquiries === 1 ? "enquiry" : "enquiries"}</span>}
        </output>
        <dl className="bp-lines">
          <div><dt>Ad budget</dt><dd>{usd(v.spend)}</dd></div>
          <div><dt>Management</dt><dd>{v.fee ? usd(v.fee) : "None"}</dd></div>
          <div><dt>One customer is worth</dt><dd>{usd(r.worth)}</dd></div>
          <div><dt>Most to spend on ads per {v.type === "enquiry" ? "enquiry" : "customer"}</dt><dd>{usd(r.target)}</dd></div>
        </dl>
        <p className="text-sm text-muted">This is a break-even point, not a forecast. Results depend on your market, offer and creative.</p>
        <LinkButton href="/contact?service=paid-advertising" arrow location="ad-budget-planner" className="w-full">Talk through my numbers</LinkButton>
      </div>
    </div>
  );
}
