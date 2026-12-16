import { AiGlyph } from "./AiGlyph";
import type { AiIcon } from "@/data/aiAutomation";

const inputs: { icon: AiIcon; label: string }[] = [
  { icon: "chat", label: "Website chat" },
  { icon: "mail", label: "Email" },
  { icon: "lead", label: "Lead forms" },
];
const outputs: { icon: AiIcon; label: string }[] = [
  { icon: "database", label: "CRM updated" },
  { icon: "calendar", label: "Booking confirmed" },
  { icon: "support", label: "Team notified" },
];

/**
 * Hero diagram: enquiries flow into an AI agent that routes work to connected tools.
 * Pure HTML/CSS (no images, no JS); the pulse on the connectors stops under reduced motion.
 */
export function AiHeroVisual() {
  return (
    <figure className="ai-hero-visual" aria-label="Diagram: enquiries from website chat, email and lead forms flow into an AI agent, which updates the CRM, confirms bookings and notifies the team.">
      <div className="ai-hv-grid" aria-hidden="true">
        <ul className="ai-hv-col">
          {inputs.map((n) => (
            <li key={n.label} className="ai-hv-node"><AiGlyph name={n.icon} size={18} />{n.label}</li>
          ))}
        </ul>
        <div className="ai-hv-core">
          <span className="ai-hv-line ai-hv-line-in" />
          <div className="ai-hv-agent">
            <AiGlyph name="spark" size={26} />
            <span className="mt-2 font-display font-semibold">AI agent</span>
            <span className="text-xs text-muted">answers · qualifies · routes</span>
          </div>
          <span className="ai-hv-line ai-hv-line-out" />
        </div>
        <ul className="ai-hv-col">
          {outputs.map((n) => (
            <li key={n.label} className="ai-hv-node ai-hv-out"><AiGlyph name={n.icon} size={18} />{n.label}</li>
          ))}
        </ul>
      </div>
      <figcaption className="ai-hv-cap">Illustration of a typical connected workflow</figcaption>
    </figure>
  );
}
