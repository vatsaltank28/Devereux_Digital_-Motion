"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface PricingTab { id: string; label: string; panel: ReactNode }

/** Service switcher on the pricing page. Every panel stays in the HTML; only the chosen one shows. */
export function PricingTabs({ tabs }: { tabs: PricingTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const list = useRef<HTMLDivElement>(null);

  const choose = (i: number) => {
    const tab = tabs[i]!;
    setActive(tab.id);
    const el = list.current?.children[i] as HTMLElement | undefined;
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "nearest", inline: "center" });
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const next = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    choose(next);
  };

  return (
    <>
      <div ref={list} role="tablist" aria-label="Services" className="pc-tabs">
        {tabs.map((t, i) => (
          <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={active === t.id} aria-controls={`panel-${t.id}`} tabIndex={active === t.id ? 0 : -1} onClick={() => choose(i)} onKeyDown={(e) => onKey(e, i)} className="pc-tab">
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} id={`panel-${t.id}`} role="tabpanel" aria-labelledby={`tab-${t.id}`} hidden={active !== t.id}>{t.panel}</div>
      ))}
    </>
  );
}
