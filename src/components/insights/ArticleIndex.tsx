import Image from "next/image";
import Link from "next/link";
import { articleCover, articlesOf, categoryOf, insightCategories, kindLabel, readMinutes, type ArticleKind } from "@/data/insights";
import { breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { FinalCTA } from "@/components/home/FinalCTA";

/** Shared page for /insights and /guides: featured article, then every article by topic. */
export function ArticleIndex({ kind, title, description }: { kind: ArticleKind; title: string; description: string }) {
  const list = articlesOf(kind);
  const featured = list[0]!;
  const fcat = categoryOf(featured.category);
  const topics = insightCategories.filter((c) => list.some((a) => a.category === c.id));
  const label = kindLabel[kind];
  const one = kind === "guides" ? "guide" : "insight";
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Resources", path: "/resources" }, { name: label, path: `/${kind}` }])} />
      <PageHero label={label} title={title} description={description} trail={[{ name: "Home", href: "/" }, { name: "Resources", href: "/resources" }, { name: label }]} />

      <section aria-label={`Featured ${one}`} className="pb-8 md:pb-12">
        <div className="wrap-wide">
          <article className="insight-featured group">
            <div className="insight-featured-media">
              <Image src={articleCover(featured)} alt="" width={1600} height={900} priority sizes="(max-width: 1024px) 92vw, 55vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            </div>
            <div className="flex flex-col justify-center p-5 sm:p-7 lg:p-10">
              <p className="insight-meta"><span>Featured</span><span aria-hidden="true">·</span><span>{fcat.short}</span><span aria-hidden="true">·</span><span>{readMinutes(featured)} min read</span></p>
              <h2 className="t-h3 mt-3">
                <Link href={`/insights/${featured.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{featured.title}</Link>
              </h2>
              <p className="t-body mt-3">{featured.excerpt}</p>
              {featured.forWho && <p className="mt-3 text-sm text-muted">For: {featured.forWho}</p>}
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-bright" aria-hidden="true">Read the {one} <span className="transition-transform group-hover:translate-x-0.5">→</span></span>
            </div>
          </article>

          <nav aria-label="Topics" className="insight-cats mt-6">
            {topics.map((c) => (
              <a key={c.id} href={`#${c.id}`} className="insight-cat">
                {c.label} <span className="work-filter-count">{list.filter((a) => a.category === c.id).length}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      {topics.map((c) => {
        const inTopic = list.filter((a) => a.category === c.id);
        return (
          <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className="section-tight border-t border-line scroll-mt-[calc(var(--header-h)+1rem)]">
            <div className="wrap-wide grid gap-6 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
                  <h2 id={`${c.id}-title`} className="t-h3">{c.short}</h2>
                  <p className="t-body mt-2 max-w-[34ch]">{c.blurb}</p>
                  <Link href={`/services/${c.service}`} className="link-arrow mt-2 inline-flex min-h-11 items-center text-sm" aria-label={`Related service for ${c.short}`}>Related service</Link>
                </div>
              </div>
              <ul className="guide-index lg:col-span-8">
                {inTopic.map((a) => (
                  <li key={a.slug}>
                    <Link href={`/insights/${a.slug}`} className="guide-row">
                      <span className="guide-row-title">{a.title}</span>
                      <span className="guide-row-for">{a.forWho}</span>
                      <span className="guide-row-time">{readMinutes(a)} min</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}

      <FinalCTA heading="Don't see your problem here?" description="Tell us what you're working through." primaryLabel="Ask us directly" location={`${kind}-final-cta`} />
    </>
  );
}
