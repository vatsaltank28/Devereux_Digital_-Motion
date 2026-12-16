"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { trustpilot, type TrustBoxKind } from "@/lib/trustpilot";

type TrustpilotGlobal = { loadFromElement: (el: HTMLElement, forceReload?: boolean) => void };

/**
 * Official Trustpilot TrustBox. The bootstrap script is loaded once in the root layout
 * (TrustpilotScript); this component only renders the widget element and asks the script to
 * initialise it after mount, so client side navigation re-renders widgets correctly.
 * Without a configured template it renders `fallback`: never a hand-made imitation of the widget.
 */
export function TrustBox({ kind, height, theme = "dark", fallback, className, extra }: {
  kind: TrustBoxKind;
  height: string;
  theme?: "dark" | "light";
  fallback: ReactNode;
  className?: string;
  /** Extra data-* attributes supplied with the dashboard snippet (e.g. data-stars, data-review-languages). */
  extra?: Record<string, string>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const templateId = trustpilot.templates[kind];
  const { businessUnitId } = trustpilot;

  useEffect(() => {
    const el = ref.current;
    if (!el || !templateId || !businessUnitId) return;
    let tries = 0;
    let timer = 0;
    const init = () => {
      const tp = (window as Window & { Trustpilot?: TrustpilotGlobal }).Trustpilot;
      if (tp) tp.loadFromElement(el, true);
      else if (tries++ < 40) timer = window.setTimeout(init, 250);
    };
    init();
    return () => window.clearTimeout(timer);
  }, [templateId, businessUnitId]);

  if (!templateId || !businessUnitId) return <>{fallback}</>;

  return (
    <div
      ref={ref}
      className={`trustpilot-widget ${className ?? ""}`}
      data-locale="en-US"
      data-template-id={templateId}
      data-businessunit-id={businessUnitId}
      data-style-height={height}
      data-style-width="100%"
      data-theme={theme}
      style={{ minHeight: height }}
      {...Object.fromEntries(Object.entries(extra ?? {}).map(([k, v]) => [`data-${k}`, v]))}
    >
      <a href={trustpilot.profileUrl} target="_blank" rel="noopener noreferrer">
        Trustpilot
      </a>
    </div>
  );
}
