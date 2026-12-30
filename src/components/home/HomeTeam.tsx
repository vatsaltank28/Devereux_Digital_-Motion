import Image from "next/image";
import Link from "next/link";
import { homeTeam, initials } from "@/data/team";
import { ArrowRight } from "@/components/ui/Icons";
import { SectionLabel } from "@/components/ui/SectionLabel";
import "@/styles/team.css";

/** Three people from the team, with a button to the full team page. */
export function HomeTeam() {
  return (
    <section aria-labelledby="home-team-title" className="section-tight border-t border-line">
      <div className="wrap-wide text-center">
        <SectionLabel>Our team</SectionLabel>
        <h2 id="home-team-title" className="t-h2 mt-4">Humans behind Devereux Digitals.</h2>
        <p className="mt-4 text-muted">An international team working on AI automation, websites and digital growth.</p>
        <ul className="ht-list">
          {homeTeam.map((p) => (
            <li key={p.name}>
              <span aria-hidden="true" className="ht-photo">{p.photo ? <Image src={p.photo} alt="" width={192} height={192} /> : initials(p.name)}</span>
              <span className="ht-who"><b>{p.name}</b><span>{p.role}</span>{p.location && <small>{p.location}</small>}</span>
            </li>
          ))}
        </ul>
        <Link href="/team" className="ht-more">See full team <ArrowRight size={18} /></Link>
      </div>
    </section>
  );
}
