import Link from "next/link";
import { groupHref } from "@/data/positioning";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArrowRight } from "@/components/ui/Icons";
import { StarMark } from "@/components/motion-lab/StarMark";

const CHOICES = [
  { title: "Automate my work", text: "Reduce repetitive tasks with AI and automation.", cta: "Explore solutions", href: groupHref("automate"), star: true,
    icon: "M12 4V7M7 7h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3zM2 12v3M22 12v3M9 12v1.5M15 12v1.5" },
  { title: "Grow my business", text: "Get more visibility, customers, leads and sales.", cta: "Explore solutions", href: groupHref("grow"), star: true,
    icon: "M3 17l6-6 4 4 8-9M15 6h6v6" },
  { title: "Build something", text: "Create a website, online store, app or software.", cta: "Explore solutions", href: groupHref("build"), star: true,
    icon: "M20 7V5a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9M10 15v4M7 19h6M16 10h4a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z" },
  { title: "Something else", text: "Have an idea or need help finding the right solution?", cta: "Let’s figure it out", href: "/contact", star: false,
    icon: "M9 17c0-2-3-3.5-3-7.5a6 6 0 0 1 12 0c0 4-3 5.5-3 7.5zM9 17h6M10 21h4" },
];

/** First choice after the hero: visitors pick their problem and land on the page that solves it. */
export function Challenges() {
  return (
    <section aria-labelledby="challenges-title" className="section-tight border-t border-line">
      <div className="wrap-wide">
        <div className="text-center">
          <SectionLabel>Your next step</SectionLabel>
          <h2 id="challenges-title" className="t-h2 mt-4">What challenges are you trying to solve?</h2>
          <p className="mt-4 text-muted">Choose what best describes what you need. We’ll guide you to the right solution.</p>
        </div>
        <ul className="chal mt-8 md:mt-10">
          {CHOICES.map((c) => (
            <li key={c.title} className="chal-card">
              {c.star && <StarMark size={20} className="card-star" />}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="chal-icon"><path d={c.icon} /></svg>
              <h3 className="chal-title"><Link href={c.href} className="pos-btn">{c.title}</Link></h3>
              <p className="chal-text">{c.text}</p>
              <span aria-hidden="true" className="chal-more">{c.cta}<ArrowRight size={18} className="chal-arrow" /></span>
            </li>
          ))}
        </ul>
        <p className="mt-7 text-center text-muted">Not sure where to start? We’re happy to help.</p>
      </div>
    </section>
  );
}
