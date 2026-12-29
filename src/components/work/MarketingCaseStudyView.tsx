import Link from "next/link";
import type { PortfolioProject } from "@/data/portfolio";
import { isDemonstration, shownFigures, type MarketingCaseStudy } from "@/data/marketingCaseStudies";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LinkButton } from "@/components/ui/Button";
import { campaignFunnel } from "@/data/campaignFunnels";
import { CampaignFunnel } from "./CampaignFunnel";
import { MarketingDemo } from "./demos/MarketingDemo";

/** Compact marketing case study. Demonstration projects say so at the top and again beside their figures. */
export function MarketingCaseStudyView({ p, cs, prev, next }: { p: PortfolioProject; cs: MarketingCaseStudy; prev: PortfolioProject; next: PortfolioProject }) {
  const demonstration = isDemonstration(cs);
  const { tiles, moreMetrics, beforeAfter } = shownFigures(cs);
  const facts = [
    { label: "Industry", value: cs.industry },
    { label: "Campaign", value: cs.campaignType },
    { label: "Duration", value: cs.duration },
    { label: "Target market", value: cs.market },
    { label: cs.budgetLabel, value: cs.budget },
  ];
  const story = [
    { title: "Overview", body: cs.overview },
    { title: "The challenge", body: cs.challenge },
    { title: "Our strategy", body: cs.strategy },
  ];

  return (
    <article className="cs">
      <header className="pt-[calc(var(--header-h)+1.25rem)] sm:pt-[calc(var(--header-h)+2.5rem)]">
        <div className="wrap-wide">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Marketing", href: "/services/digital-marketing" }, { name: p.title }]} />
          <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-7">
              <span className="cs-badge">{cs.categoryName}</span>
              <h1 className="t-h1 mt-3">{p.title}</h1>
              <p className="t-lead mt-3 max-w-[32ch]">{cs.headline}</p>
              {demonstration && (
                <div className="mk-demo-note" role="note">
                  <p className="font-semibold">Illustrative Demonstration Project</p>
                  <p className="mt-1 text-muted">{p.title} is a fictional brand. The campaign and every figure on this page are sample data that show how we plan and measure this kind of work. They are not results from a real client.</p>
                </div>
              )}
              <a href="#demo" className="btn btn-primary mt-6 max-sm:w-full">Try the interactive demo</a>
            </div>
            <dl className="cs-facts lg:col-span-5">
              {facts.map((f) => (
                <div key={f.label} className="cs-fact">
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>

        <section aria-labelledby="performance-title" className="cs-section">
          <div className="wrap-wide">
            <h2 id="performance-title" className="t-h3">Campaign performance</h2>
            <p className="t-body mt-2">{demonstration && "Sample figures. "}Totals for the full {cs.duration}, unless a label says otherwise.</p>
            <dl className="mk-tiles mt-5">
              {tiles.map((t, i) => (
                <div key={t.label} className={i === 0 ? "mk-tile is-primary" : "mk-tile"}>
                  <dt>{t.label}</dt>
                  <dd>{t.value}</dd>
                </div>
              ))}
            </dl>
            <details className="mk-more">
              <summary>View all campaign metrics</summary>
              <dl>
                <div><dt>{cs.budgetLabel}</dt><dd>{cs.budget}</dd></div>
                {moreMetrics.map((m) => (
                  <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>
                ))}
              </dl>
            </details>
          </div>
        </section>

      <section id="demo" aria-labelledby="demo-title" className="cs-section scroll-mt-[var(--header-h)] border-t border-line">
        <div className="wrap-wide">
          <h2 id="demo-title" className="t-h3">{cs.demo.title}</h2>
          <p className="t-body mt-2 mb-6 max-w-[62ch]">{cs.demo.body}</p>
          <MarketingDemo slug={p.slug} />
        </div>
      </section>

      <section aria-label="Campaign story" className="cs-section border-t border-line">
        <div className="wrap-wide grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-7 lg:col-span-6">
            {story.map((s) => (
              <div key={s.title}>
                <h2 className="t-h4">{s.title}</h2>
                <p className="t-body mt-2">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <h2 className="t-h4">What we did</h2>
            <ul className="mt-4 space-y-3">
              {cs.actions.map((a) => (
                <li key={a} className="cs-ring-item">{a}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="timeline-title" className="cs-section border-t border-line">
        <div className="wrap-wide">
          <h2 id="timeline-title" className="t-h3">Campaign timeline</h2>
          <ol className="mk-phases mt-5">
            {cs.phases.map((ph) => (
              <li key={ph.title} className="mk-phase">
                <span className="mk-phase-when">{ph.when}</span>
                <h3 className="t-h4 mt-2">{ph.title}</h3>
                <p className="t-body mt-2">{ph.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

        <section aria-labelledby="path-title" className="cs-section border-t border-line">
          <div className="wrap-wide">
            <h2 id="path-title" className="t-h3">From first view to final result</h2>
            <p className="t-body mb-6 mt-2 max-w-[62ch]">{demonstration && "Sample figures. "}Choose a stage to see how many people carried on, and what we did to help them.</p>
            <CampaignFunnel stages={campaignFunnel(p.slug)} />
          </div>
        </section>

        <section aria-label={demonstration ? "Results breakdown, sample figures" : "Results breakdown"} className="cs-section pt-0">
          <div className="wrap-wide grid gap-6 lg:grid-cols-2 lg:gap-8">
            <div className="mk-panel">
              <h2 className="t-h4">Before vs after{demonstration && " (sample figures)"}</h2>
              <table className="mk-ba mt-4">
                <thead>
                  <tr><th scope="col">Metric</th><th scope="col">Before</th><th scope="col">After</th></tr>
                </thead>
                <tbody>
                  {beforeAfter.map((r) => (
                    <tr key={r.label}>
                      <th scope="row">{r.label}</th>
                      <td>{r.before}</td>
                      <td className="is-after">{r.after}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mk-panel">
              <h2 className="t-h4">Results by channel{demonstration && " (sample figures)"}</h2>
              <ul className="mt-4 space-y-4">
                {cs.channels.map((c) => (
                  <li key={c.name}>
                    <div className="mk-ch">
                      <span className="mk-ch-name">{c.name}</span>
                      <span className="mk-ch-val">{c.result} · {c.share}%</span>
                    </div>
                    <div className="mk-bar mt-2" aria-hidden="true"><span style={{ width: `${c.share}%` }} /></div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

      <section aria-labelledby="impact-title" className="cs-section pt-0">
        <div className="wrap-wide">
          <div className="mk-impact">
            <div>
              <h2 id="impact-title" className="t-h3">The impact</h2>
              <p className="t-body mt-3 max-w-[62ch]">{demonstration ? cs.outcome : cs.impact}</p>
            </div>
            <LinkButton href={`/contact?service=${cs.service}`} arrow location={`marketing-case-study:${p.slug}`} className="shrink-0 max-sm:w-full">
              Start a project
            </LinkButton>
          </div>
        </div>
      </section>

      <nav aria-label="More marketing projects" className="cs-section pt-0">
        <div className="wrap-wide grid grid-cols-2 gap-3 sm:gap-4">
          <Link href={`/work/${prev.slug}`} className="cs-pn">
            <span className="cs-pn-k">Previous</span>
            <span className="cs-pn-t">← {prev.title}</span>
          </Link>
          <Link href={`/work/${next.slug}`} className="cs-pn items-end text-right">
            <span className="cs-pn-k">Next</span>
            <span className="cs-pn-t">{next.title} →</span>
          </Link>
        </div>
      </nav>
    </article>
  );
}
