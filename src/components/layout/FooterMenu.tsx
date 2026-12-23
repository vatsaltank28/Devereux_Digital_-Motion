import Link from "next/link";

/** Footer column that stays closed until its heading is tapped. Native <details>, so it works without JavaScript. */
export function FooterMenu({ title, all, links }: { title: string; all: { label: string; href: string }; links: { label: string; href: string }[] }) {
  return (
    <details className="sf-menu">
      <summary>
        <h2 className="sf-heading">{title}</h2>
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="sf-menu-arrow">
          <path d="M5 7.5l5 5 5-5" />
        </svg>
      </summary>
      <ul className="sf-list">
        {[...links, all].map((l) => (
          <li key={l.href}><Link className="sf-link link-quiet" href={l.href}>{l.label}</Link></li>
        ))}
      </ul>
    </details>
  );
}
