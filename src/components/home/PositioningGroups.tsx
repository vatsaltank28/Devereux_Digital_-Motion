"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Fragment, useState } from "react";
import type { PositioningGroup } from "@/data/positioning";
import { ArrowRight } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

/** The demo is only downloaded once Automate is opened, so it costs nothing on page load. */
const SolutionDemo = dynamic(() => import("@/components/solutions/SolutionDemo").then((m) => m.SolutionDemo), {
  loading: () => <div className="pos-demo-wait" aria-hidden="true" />,
});

/**
 * Three cards; choosing one lists its services. One group is open at a time. Each panel follows its card in the
 * page, so phones get an accordion and wide screens show the panel in a full row under the three cards.
 */
export function PositioningGroups({ groups }: { groups: PositioningGroup[] }) {
  const [openId, setOpenId] = useState<PositioningGroup["id"] | null>(null);
  return (
    <div className="pos mt-8">
      {groups.map((g) => {
        const open = openId === g.id;
        return (
          <Fragment key={g.id}>
            <div className={cn("pos-card", `pos-card--${g.id}`, open && "is-open")}>
              <h3 className="pos-title">
                <button type="button" aria-expanded={open} aria-controls={`pos-${g.id}`} onClick={() => setOpenId(open ? null : g.id)} className="pos-btn">{g.title}</button>
              </h3>
              <p className="pos-desc">{g.description}</p>
              <p className="pos-sum">{g.summary}</p>
              <span aria-hidden="true" className="pos-more">
                {open ? "Hide services" : "See services"}
                <ArrowRight size={18} className="pos-arrow" />
              </span>
            </div>
            <div id={`pos-${g.id}`} role="region" aria-label={`${g.title} services`} hidden={!open} className={cn("pos-panel", g.id === "automate" && "has-demo")}>
              <div className="min-w-0">
                <ul className="pos-list">
                  {g.items.map((s) => (
                    <li key={s.slug}>
                      <Link href={s.href} className="pos-link">
                        <span className="min-w-0">
                          <span className="block font-display text-[1.05rem] font-semibold">{s.title}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-muted">{s.desc}</span>
                        </span>
                        <ArrowRight size={18} className="shrink-0 text-accent-bright" />
                      </Link>
                    </li>
                  ))}
                </ul>
                {g.cta && <Link href={g.cta.href} className="btn btn-primary mt-6 max-sm:w-full"><span>{g.cta.label}</span><ArrowRight /></Link>}
              </div>
              {g.id === "automate" && open && <div className="ai-page min-w-0"><SolutionDemo slug="ai-chat-whatsapp-agents" /></div>}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
