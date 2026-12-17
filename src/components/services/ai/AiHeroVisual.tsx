"use client";

import { useState } from "react";
import type { AiIcon } from "@/data/aiAutomation";
import { cn } from "@/lib/cn";
import { AiGlyph } from "./AiGlyph";

type Channel = { icon: AiIcon; label: string; message: string; steps: { icon: AiIcon; title: string; text: string }[] };

const CHANNELS: Channel[] = [
  {
    icon: "chat", label: "Website chat", message: "Do you have anything free on Thursday?",
    steps: [
      { icon: "spark", title: "AI agent replies", text: "Offers the open times from your calendar" },
      { icon: "calendar", title: "Booking confirmed", text: "The visitor picks 2pm" },
      { icon: "support", title: "Team notified", text: "Details sent to the right person" },
    ],
  },
  {
    icon: "mail", label: "Email", message: "Could you send a quote for 40 units?",
    steps: [
      { icon: "spark", title: "AI agent reads it", text: "Recognises a quote request" },
      { icon: "content", title: "Reply drafted", text: "A person checks it before it is sent" },
      { icon: "database", title: "CRM updated", text: "The request is saved against the contact" },
    ],
  },
  {
    icon: "lead", label: "Lead form", message: "New lead: budget and timeline provided",
    steps: [
      { icon: "spark", title: "AI agent qualifies", text: "Checks the answers against your criteria" },
      { icon: "database", title: "CRM updated", text: "Contact and deal created" },
      { icon: "mail", title: "Follow up sent", text: "The lead gets a reply and a booking link" },
    ],
  },
];

/** Hero demo: pick where an enquiry comes from and watch it move through a sample workflow. Motion is CSS only. */
export function AiHeroVisual() {
  const [active, setActive] = useState(0);
  const c = CHANNELS[active]!;
  return (
    <figure className="ai-hero-visual">
      <p className="text-sm font-semibold">Where does the enquiry arrive?</p>
      <div role="group" aria-label="Choose an enquiry channel" className="ai-hv-pick mt-3">
        {CHANNELS.map((x, i) => (
          <button key={x.label} type="button" aria-pressed={i === active} onClick={() => setActive(i)} className={cn("ai-hv-node", i === active && "is-on")}>
            <AiGlyph name={x.icon} size={18} />{x.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <p key={c.label} className="ai-hv-msg">“{c.message}”</p>
        <ol key={active} className="ai-hv-steps">
          {c.steps.map((s, i) => (
            <li key={s.title} style={{ animationDelay: `${0.35 + i * 0.55}s` }}>
              <span className="ai-icon"><AiGlyph name={s.icon} size={20} /></span>
              <span><span className="block font-display font-semibold">{s.title}</span><span className="block text-sm text-muted">{s.text}</span></span>
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="ai-hv-cap">Illustration of a typical connected workflow</figcaption>
    </figure>
  );
}
