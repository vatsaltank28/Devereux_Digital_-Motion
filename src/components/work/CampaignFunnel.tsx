"use client";

import { useState } from "react";
import type { FunnelStage } from "@/data/campaignFunnels";

const percent = (n: number) => `${n < 10 ? n.toFixed(1) : Math.round(n)}%`;

/** The campaign as one path. Each bar is the share of the previous stage that carried on; choosing a stage shows the work behind it. */
export function CampaignFunnel({ stages }: { stages: FunnelStage[] }) {
  // Opens on the main result, the stage visitors care about most.
  const [at, setAt] = useState(stages.length - 1);
  const s = stages[at]!;
  return (
    <div className="cf">
      <ol className="cf-list">
        {stages.map((x, i) => (
          <li key={x.label}>
            <button type="button" aria-pressed={i === at} onClick={() => setAt(i)} className="cf-stage">
              <span className="cf-name">{x.label}</span>
              <b className="cf-value">{x.value}</b>
              <span className="cf-bar" aria-hidden="true"><i style={{ transform: `scaleX(${x.rate === null ? 1 : Math.max(0.012, x.rate / 100)})` }} /></span>
              <span className="cf-rate">{x.rate === null ? "Start" : percent(x.rate)}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="cf-detail" role="status">
        <div key={at} className="cf-in">
          <p className="cf-big">{s.rate === null ? s.value : percent(s.rate)}</p>
          <p className="t-h4 mt-2">{s.rate === null ? `The campaign started with ${s.value} views.` : `of ${stages[at - 1]!.label.toLowerCase()} ${s.did}.`}</p>
          <h3 className="mt-6 text-sm font-semibold text-muted">What we did here</h3>
          <p className="t-body mt-1.5">{s.work}</p>
        </div>
      </div>
    </div>
  );
}
