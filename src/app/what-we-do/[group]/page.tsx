import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { groupHref, positioning } from "@/data/positioning";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArrowRight } from "@/components/ui/Icons";
import { PositioningCards } from "@/components/home/PositioningCards";
import { FinalCTA } from "@/components/home/FinalCTA";
import { SolutionDemo } from "@/components/solutions/SolutionDemo";
import "@/styles/ai-automation.css";
import "@/styles/solutions.css";

type Params = { group: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return positioning.map((g) => ({ group: g.id }));
}

const getGroup = (id: string) => positioning.find((g) => g.id === id);

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const group = getGroup((await params).group);
  if (!group) return {};
  return buildMetadata({ title: `${group.title}: ${group.summary}`, description: group.description, path: groupHref(group.id) });
}

/** One page per homepage group (Automate, Build, Grow), listing the services inside it. */
export default async function GroupPage({ params }: { params: Promise<Params> }) {
  const group = getGroup((await params).group);
  if (!group) notFound();
  const hasDemo = group.id === "automate";
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: group.title, path: groupHref(group.id) }])} />
      <PageHero label="What we do" title={group.title} description={group.description} trail={[{ name: "Home", href: "/" }, { name: group.title }]}>
        <p className="font-semibold">{group.summary}</p>
      </PageHero>

      <section aria-labelledby="group-services-title" className="section-tight border-t border-line">
        <div className="wrap-wide">
          <h2 id="group-services-title" className="t-h2">{group.title} services</h2>
          <div className={hasDemo ? "pos-panel has-demo mt-8" : "pos-panel mt-8"}>
            <div className="min-w-0">
              <ul className="pos-list">
                {group.items.map((s) => (
                  <li key={s.slug}>
                    <Link href={s.href} className="pos-link">
                      <span className="block font-display text-[1.15rem] font-semibold">{s.title}</span>
                      <span className="mt-1 block leading-relaxed text-muted">{s.desc}</span>
                      <span className="mt-auto flex items-center gap-2 pt-3 text-sm font-semibold text-accent-bright">{s.cta} <ArrowRight size={16} /></span>
                    </Link>
                  </li>
                ))}
              </ul>
              {group.cta && <Link href={group.cta.href} className="btn btn-primary mt-6 max-sm:w-full"><span>{group.cta.label}</span><ArrowRight /></Link>}
            </div>
            {hasDemo && <div className="ai-page min-w-0"><SolutionDemo slug="ai-chat-whatsapp-agents" /></div>}
          </div>
        </div>
      </section>

      <section aria-labelledby="group-more-title" className="section-tight border-t border-line">
        <div className="wrap-wide">
          <SectionLabel>What we do</SectionLabel>
          <h2 id="group-more-title" className="t-h2 mt-4">More ways we can help.</h2>
          <PositioningCards groups={positioning.filter((g) => g.id !== group.id)} />
        </div>
      </section>

      <FinalCTA location={`group-${group.id}`} />
    </>
  );
}
