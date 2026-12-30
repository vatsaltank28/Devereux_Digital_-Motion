import Link from "next/link";
import { groupHref, type PositioningGroup } from "@/data/positioning";
import { ArrowRight } from "@/components/ui/Icons";
import { StarMark } from "@/components/motion-lab/StarMark";
import { cn } from "@/lib/cn";

/** Automate, Grow and Build cards. Each whole card opens that group's own page. */
export function PositioningCards({ groups }: { groups: PositioningGroup[] }) {
  return (
    <ul className={cn("pos mt-8", groups.length === 2 && "pos--two")}>
      {groups.map((g) => (
        <li key={g.id} className={`pos-card pos-card--${g.id}`}>
          <StarMark size={24} className="card-star" />
          <h3 className="pos-title"><Link href={groupHref(g.id)} className="pos-btn">{g.title}</Link></h3>
          <p className="pos-desc">{g.description}</p>
          <p className="pos-sum">{g.summary}</p>
          <span aria-hidden="true" className="pos-more">See services <ArrowRight size={18} className="pos-arrow" /></span>
        </li>
      ))}
    </ul>
  );
}
