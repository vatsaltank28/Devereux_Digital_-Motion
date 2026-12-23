import Link from "next/link";
import { ServiceGlyph } from "@/components/visuals/ServiceGlyph";

/**
 * One rich menu entry (desktop dropdowns + mobile menu): optional icon tile, title with a sliding arrow
 * and a one line description.
 */
export function NavItem({ href, title, desc, glyph, current, onClick, className = "nav-item" }: { href: string; title: string; desc: string; glyph?: string; current?: boolean; onClick?: () => void; className?: string }) {
  return (
    <Link href={href} onClick={onClick} aria-current={current ? "page" : undefined} className={className}>
      {glyph && <span className="nav-item-icon" aria-hidden="true"><ServiceGlyph slug={glyph} size={26} /></span>}
      <span className="min-w-0 flex-1">
        <span className="nav-item-title">
          {title}
          {current ? <span aria-hidden="true" className="nav-item-here">You are here</span> : <span aria-hidden="true" className="nav-item-arrow">→</span>}
        </span>
        <span className="nav-item-desc">{desc}</span>
      </span>
    </Link>
  );
}
