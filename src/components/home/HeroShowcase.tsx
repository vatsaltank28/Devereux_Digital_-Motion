import Image from "next/image";
import Link from "next/link";
import { serviceWork } from "@/data/media";

const crm = serviceWork["ai-business-solutions"]!.find((m) => m.src.endsWith("04.jpg"))!;

/**
 * Hero visual: a client website, a client dashboard and a sample AI workflow in browser frames. Each opens the
 * related page, and each result chip opens the client message it comes from. Server rendered; motion is CSS only and off for reduced motion.
 */
const CARDS = [
  { href: "/work/apparelnbags", src: "/work/case-studies/apparelnbags/still-1.jpg", alt: "ApparelnBags case study", label: "Ecommerce", cls: "hs-card--a", w: 1920, h: 1200, priority: true },
  { href: "/work/custom-crm-dashboard", src: crm.src, alt: "Custom CRM dashboard project", label: "Dashboard", cls: "hs-card--b", w: crm.width, h: crm.height, priority: false },
];

const FLOW = [
  { t: "New enquiry", d: "Website chat" },
  { t: "AI agent replies", d: "Answers and qualifies" },
  { t: "CRM updated", d: "Contact saved" },
  { t: "Booking confirmed", d: "Team notified" },
];

const ICONS = {
  trend: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  star: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />,
  deal: <path d="M12 3v18M16.5 7.5c-.8-1.3-2.4-2-4.5-2-2.6 0-4.3 1.3-4.3 3.2 0 4.3 9 2.3 9 6.6 0 2-1.9 3.3-4.7 3.3-2.3 0-4-.8-4.8-2.3" />,
} as const;

const CHIPS = [
  { text: "“Orders doubled this month”", sub: "Marketing client’s message", tone: "pink", icon: "trend", cls: "hs-chip--1", href: "/reviews#review-digital-marketing" },
  { text: "5 star reviews", sub: "Public on Trustpilot", tone: "white", icon: "star", cls: "hs-chip--2", href: "/reviews" },
  { text: "$20K client deal from ads", sub: "Advertising client’s message", tone: "cobalt", icon: "deal", cls: "hs-chip--3", href: "/reviews#review-paid-advertising" },
] as const;

export function HeroShowcase() {
  return (
    <div className="hs-root" aria-label="Recent client work" role="group">
      <div aria-hidden="true" className="hs-aurora" />
      <div className="hs-stack">
        {CARDS.map((c) => (
          <figure key={c.href} className={`hs-card ${c.cls}`}>
            <Link href={c.href} className="block">
              <div className="hs-bar">
                <i aria-hidden="true" />
                <i aria-hidden="true" />
                <i aria-hidden="true" />
                <span>{c.label}</span>
              </div>
              <Image src={c.src} alt={c.alt} width={c.w} height={c.h} sizes="(max-width: 1024px) 62vw, 30vw" priority={c.priority} className="hs-img" />
            </Link>
          </figure>
        ))}
        <figure className="hs-card hs-card--c">
          <Link href="/services/ai-business-solutions" className="block" aria-label="Explore AI Agents & Business Automation: sample workflow from enquiry to booking">
            <div className="hs-bar"><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><span>AI workflow (sample)</span></div>
            <ol className="hs-flow" aria-hidden="true">
              {FLOW.map((f, i) => <li key={f.t} style={{ animationDelay: `${0.4 + i * 0.25}s` }}><b>{f.t}</b><span>{f.d}</span></li>)}
            </ol>
          </Link>
        </figure>
        {CHIPS.map((c) => (
          <Link key={c.text} href={c.href} className={`hs-chip hs-chip-link hs-chip--${c.tone} ${c.cls}`}>
            <span aria-hidden="true" className="hs-chip-ico">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[c.icon]}</svg>
            </span>
            <span><span className="block">{c.text}</span><span className="hs-chip-sub">{c.sub}</span></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
