import Link from "next/link";
import type { ReactNode } from "react";
import { publishedServices } from "@/data/services";
import { included } from "@/data/included";
import { getReviews } from "@/data/reviews";
import { trustpilotReviews } from "@/data/trustpilotReviews";

/** Figures are computed from the site's own content. Server rendered with no client JavaScript. */
const serviceCount = publishedServices.length;
const deliverableCount = Object.values(included).reduce((n, l) => n + l.length, 0);
const reviewCount = publishedServices.reduce((n, s) => n + getReviews(s.slug).length, 0);
// "Client reviews" opens the service with the strongest review wall.
const topReviewed = [...publishedServices].sort((a, b) => getReviews(b.slug).length - getReviews(a.slug).length)[0];

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

const STATS = [
  {
    value: String(serviceCount), label: "Services under one roof", sub: "Design, build and grow", cta: "Explore services", href: "/services", tone: "blue",
    icon: icon(<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>),
  },
  {
    value: String(deliverableCount), label: "Deliverables you can order", sub: "Individual items listed across our seven service pages, not a project count", cta: "See what’s included", href: "/services", tone: "pink",
    icon: icon(<><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" /><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" /></>),
  },
  {
    value: "5.0", label: "Trustpilot stars", sub: `Average of the ${trustpilotReviews.length} public Trustpilot reviews quoted on this site`, cta: "Read them in full", href: "/#trustpilot", tone: "green",
    icon: icon(<path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z" />),
  },
  {
    value: String(reviewCount), label: "Direct client reviews", sub: "Sent to us by clients, separate from Trustpilot. Several include the original chat", cta: "View the reviews",
    href: `/services/${topReviewed?.slug ?? "web-design-development"}#reviews`, tone: "sky",
    icon: icon(<><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-5A8 8 0 1 1 21 12z" /><path d="M8.5 11h7M8.5 14h4" /></>),
  },
];

export function CapabilityStats() {
  return (
    <section aria-labelledby="results-title" className="proof-band">
      <div className="wrap-wide">
        <div className="proof-head">
          <div>
            <p className="proof-kicker">By the numbers</p>
            <h2 id="results-title" className="t-h2 mt-3">
              The work speaks. <span className="proof-em">The results matter.</span>
            </h2>
          </div>
          <p>One team across strategy, design, technology and growth, with feedback from the clients we work with.</p>
        </div>
        <ul className="proof-grid">
          {STATS.map((s) => (
            <li key={s.label}>
              <Link href={s.href} className="proof-card" data-tone={s.tone}>
                <span className="proof-icon">{s.icon}</span>
                <span className="proof-value">{s.value}</span>
                <span className="proof-label">{s.label}</span>
                <span className="proof-sub">{s.sub}</span>
                <span className="proof-go">
                  {s.cta} <span aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="proof-cta">
          <Link href="/work" className="chat-proof-btn">
            See the work behind the numbers <span aria-hidden="true" className="chat-proof-arrow">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
