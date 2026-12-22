"use client";

import { useId, useState } from "react";
import type { Faq } from "@/data/types";
import { PlusIcon } from "@/components/ui/Icons";

/**
 * S09, FAQ accordion (DESIGN.md §4.9). Native <button> triggers with aria-expanded/aria-controls;
 * answers stay in the DOM (collapsed panels are inert + aria-hidden, not removed), so text remains
 * searchable. CSS animates each panel (grid row 0fr to 1fr) and the plus icon, no animation library.
 * One panel open at a time keeps the page short; every question is reachable by Tab.
 *
 * With `initialCount` only the first questions show, above a centred "View more questions" button. The rest stay
 * in the HTML (hidden) for search engines.
 */
export function FAQAccordion({ faqs, initialCount }: { faqs: Faq[]; initialCount?: number }) {
  const base = useId();
  const [openId, setOpenId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const preview = initialCount !== undefined;
  const limit = preview && !showAll ? initialCount : faqs.length;
  const listId = `${base}-list`;

  const toggleAll = () => {
    setShowAll(!showAll);
    if (showAll) setOpenId(null);
    // Continue keyboard and screen reader users at the first question that was just revealed.
    else requestAnimationFrame(() => document.getElementById(`${base}-btn-${faqs[initialCount ?? 0]?.id}`)?.focus({ preventScroll: true }));
  };

  if (faqs.length === 0) return null;

  const list = (
    <div id={listId} className={`divide-y divide-line ${preview ? "border-t-2 border-t-accent" : "border-y border-line"}`}>
      {faqs.map((faq, i) => {
        const open = openId === faq.id;
        const buttonId = `${base}-btn-${faq.id}`;
        const panelId = `${base}-panel-${faq.id}`;
        return (
          <div key={faq.id} hidden={i >= limit}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : faq.id)}
                className="flex min-h-16 w-full items-center justify-between gap-6 py-5 text-left font-display text-[clamp(1.1rem,1rem+0.5vw,1.4rem)] font-medium leading-snug tracking-[-0.015em] transition-colors hover:text-accent-bright"
              >
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className={`grid size-9 shrink-0 place-items-center rounded-full ${preview ? "text-accent-bright" : "border border-line-strong"} transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-45" : ""}`}
                >
                  <PlusIcon size={preview ? 22 : 16} />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!open}
              inert={!open}
              className={`faq-panel${open ? " is-open" : ""}`}
            >
              <div className="overflow-hidden">
                <p className="t-body max-w-[58ch] pb-7 pr-12">{faq.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (!preview || faqs.length <= initialCount) return list;
  return (
    <>
      {list}
      <div className="mt-8 flex justify-center">
        <button type="button" onClick={toggleAll} aria-expanded={showAll} aria-controls={listId} className="btn btn-secondary faq-more">
          {showAll ? "View fewer questions" : "View more questions"}
          <PlusIcon size={18} className={`transition-transform duration-300 motion-reduce:transition-none ${showAll ? "rotate-45" : ""}`} />
        </button>
      </div>
    </>
  );
}
