import Image from "next/image";
import Link from "next/link";

/**
 * Hero visual: a stack of live client websites in browser frames, each opening its case study,
 * with result chips around it. Server rendered; motion is CSS only and off for reduced motion.
 */
const CARDS = [
  { slug: "apparelnbags", name: "ApparelnBags", label: "Ecommerce", cls: "hs-card--a", priority: true },
  { slug: "reloop", name: "Reloop", label: "Web Design", cls: "hs-card--b", priority: false },
  { slug: "seamless-ai", name: "Seamless.AI", label: "AI & Automation", cls: "hs-card--c", priority: false },
];

const ICONS = {
  trend: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  star: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />,
  deal: <path d="M12 3v18M16.5 7.5c-.8-1.3-2.4-2-4.5-2-2.6 0-4.3 1.3-4.3 3.2 0 4.3 9 2.3 9 6.6 0 2-1.9 3.3-4.7 3.3-2.3 0-4-.8-4.8-2.3" />,
} as const;

const CHIPS = [
  { text: "Orders doubled this month", tone: "pink", icon: "trend", cls: "hs-chip--1", href: "/#reviews" },
  { text: "5.0 client rating", tone: "white", icon: "star", cls: "hs-chip--2", href: "/#reviews" },
  { text: "$20K deal closed from ads", tone: "cobalt", icon: "deal", cls: "hs-chip--3", href: "/#reviews" },
] as const;

export function HeroShowcase() {
  return (
    <div className="hs-root" aria-label="Recent client work" role="group">
      <div aria-hidden="true" className="hs-aurora" />
      <div className="hs-stack">
        {CARDS.map((c) => (
          <figure key={c.slug} className={`hs-card ${c.cls}`}>
            <Link href={`/work/${c.slug}`} className="block">
              <div className="hs-bar">
                <i aria-hidden="true" />
                <i aria-hidden="true" />
                <i aria-hidden="true" />
                <span>{c.label}</span>
              </div>
              <Image src={`/work/case-studies/${c.slug}/still-1.jpg`} alt={`${c.name} case study`} width={1920} height={1200} sizes="(max-width: 1024px) 62vw, 30vw" priority={c.priority} className="hs-img" />
            </Link>
          </figure>
        ))}
        {CHIPS.map((c) => (
          <Link key={c.text} href={c.href} className={`hs-chip hs-chip-link hs-chip--${c.tone} ${c.cls}`}>
            <span aria-hidden="true" className="hs-chip-ico">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[c.icon]}</svg>
            </span>
            {c.text}
          </Link>
        ))}
      </div>
    </div>
  );
}
