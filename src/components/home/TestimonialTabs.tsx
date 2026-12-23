"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

interface Tab { id: string; label: string; panel: ReactNode }

/**
 * Accessible tabs (arrow keys, Home, End). Links to an anchor inside a closed panel, such as the hero's
 * client message chips, open that panel first and then scroll to it.
 */
export function TestimonialTabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reveal = (hash: string) => {
      const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      const panel = target?.closest<HTMLElement>("[role=tabpanel]");
      if (!target || !panel || !root.current?.contains(panel)) return;
      setActive(Number(panel.dataset.index));
      setTimeout(() => target.scrollIntoView(), 60);
    };
    const fromLocation = () => reveal(window.location.hash);
    // Same page links use pushState, which does not fire hashchange.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>("a[href*='#']");
      if (a && a.pathname === window.location.pathname) reveal(a.hash);
    };
    fromLocation();
    window.addEventListener("hashchange", fromLocation);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", fromLocation);
      document.removeEventListener("click", onClick);
    };
  }, []);

  const onKey = (e: KeyboardEvent) => {
    const last = tabs.length - 1;
    const next = { ArrowRight: active === last ? 0 : active + 1, ArrowLeft: active === 0 ? last : active - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    document.getElementById(`tt-tab-${tabs[next]!.id}`)?.focus();
  };

  return (
    <div ref={root}>
      <div role="tablist" aria-label={label} onKeyDown={onKey} className="tt-tabs">
        {tabs.map((t, i) => (
          <button key={t.id} id={`tt-tab-${t.id}`} type="button" role="tab" aria-selected={i === active} aria-controls={`tt-panel-${t.id}`} tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)} className="tt-tab">
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.id} id={`tt-panel-${t.id}`} role="tabpanel" data-index={i} aria-labelledby={`tt-tab-${t.id}`} hidden={i !== active} className="mt-8">
          {t.panel}
        </div>
      ))}
    </div>
  );
}
