import Link from "next/link";
import { CheckIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export interface PlanCardProps {
  name: string;
  /** Small line above the price, e.g. "One off, starting at". */
  pre?: string;
  price: number;
  /** After the price, e.g. "/month". */
  per?: string;
  /** Intro line above the tick list. */
  text?: string;
  features: string[];
  href: string;
  cta?: string;
  recommended?: boolean;
}

/** One package card, used on the pricing page and in every service's pricing section. */
export function PlanCard({ name, pre, price, per, text, features, href, cta = "Choose this plan", recommended }: PlanCardProps) {
  return (
    <li className={cn("pc-card", recommended && "is-top")}>
      {recommended && <span className="pc-tag">Recommended</span>}
      <h3 className="pc-name">{name}</h3>
      {pre && <p className="pc-pre">{pre}</p>}
      <p className="pc-amount">{usd(price)}{per && <small>{per}</small>}</p>
      <div className="pc-body">
        {text && <p className="pc-text">{text}</p>}
        {features.length > 0 && (
          <ul>
            {features.map((f) => <li key={f}><CheckIcon size={16} className="price-check mt-[0.2rem] shrink-0" /><span>{f}</span></li>)}
          </ul>
        )}
      </div>
      <Link href={href} className={cn("btn w-full", recommended ? "btn-primary" : "btn-secondary")}>
        {cta}<span className="sr-only">: {name}</span>
      </Link>
    </li>
  );
}
