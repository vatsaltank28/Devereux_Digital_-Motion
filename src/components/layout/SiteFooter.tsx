import Link from "next/link";
import { ContactIcons } from "@/components/ui/ContactLinks";
import { AI_NAV_LABEL, site, legalNav, ctaLabels } from "@/lib/site";
import { BookAuditLink } from "@/components/ui/BookAuditLink";
import { publishedServices } from "@/data/services";
import { AI_HUB, solutionLinks } from "@/data/aiSolutions";
import { serviceGroups } from "@/data/nav";
import { LogoMark } from "@/components/visuals/LogoMark";
import { CurrentYear } from "./CurrentYear";
import { CookieSettingsLink } from "./CookieSettingsLink";
import { TrustBox } from "@/components/trustpilot/TrustBox";
import { TrustpilotLink, TrustpilotStar } from "@/components/trustpilot/TrustpilotLink";

const columns: { title: string; href?: string; links: { label: string; href: string }[] }[] = [
  { title: AI_NAV_LABEL, href: AI_HUB, links: solutionLinks.map((s) => ({ label: s.title, href: s.href })) },
  {
    title: "Services",
    href: "/services",
    links: serviceGroups
      .flatMap((g) => g.slugs)
      .flatMap((slug) => publishedServices.filter((s) => s.slug === slug))
      .map((s) => ({ label: s.shortTitle, href: `/services/${s.slug}` })),
  },
  {
    title: "Explore",
    links: [
      { label: "Our Work", href: "/work" },
      { label: "About Us", href: "/about" },
      { label: "Client Reviews", href: "/reviews" },
      { label: "Insights & Guides", href: "/insights" },
      { label: "Careers & Partners", href: "/careers" },
    ],
  },
];

/** Complete footer (PRD §7.3). Contact details and socials render only when approved + configured. */
export function SiteFooter() {
  const email = site.contact.email;

  return (
    <footer className="site-footer relative overflow-hidden border-t border-line bg-bg">
      <div className="wrap-wide pb-6 pt-10 md:pb-8 md:pt-20">
        <div className="sf-top">
          <div className="sf-brand">
            <Link href="/" className="inline-flex min-h-11 items-center gap-3" aria-label={`${site.name} home`}>
              <LogoMark animateOnMount={false} size={34} />
              <span className="font-display text-xl font-semibold tracking-tight">{site.name}</span>
            </Link>
            <p className="mt-4 max-w-sm text-[1.0625rem] leading-relaxed text-muted">
              {site.tagline}
            </p>
            {email ? (
              <a className="sf-email link-quiet" href={`mailto:${email}`}>
                {email}
              </a>
            ) : null}
            <ContactIcons className="mt-5" />
            <TrustBox
              kind="mini"
              height="110px"
              className="sf-tp-widget"
              fallback={
                <TrustpilotLink className="sf-tp">
                  <TrustpilotStar />
                  Read our reviews on Trustpilot
                </TrustpilotLink>
              }
            />
            <div className="sf-cta flex flex-wrap gap-3">
              <Link href="/contact" className="btn btn-primary btn-sm">{ctaLabels.startProject}</Link>
              <BookAuditLink className="btn btn-secondary btn-sm" location="footer">{ctaLabels.audit}</BookAuditLink>
            </div>
          </div>

          <nav aria-label="Footer" className="sf-nav">
            {columns.map((c, i) => (
              <section key={c.title} className="sf-col" aria-labelledby={`sf-h-${i}`}>
                <h2 id={`sf-h-${i}`} className="sf-heading">
                  {c.href ? <Link href={c.href} className="sf-heading-link">{c.title}</Link> : c.title}
                </h2>
                <ul className="sf-list">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link className="sf-link link-quiet" href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <section className="sf-col" aria-labelledby="sf-h-touch">
              <h2 id="sf-h-touch" className="sf-heading">Get in touch</h2>
              <ul className="sf-list">
                <li><Link className="sf-link link-quiet" href="/contact#enquiry">{ctaLabels.startProject}</Link></li>
                <li><BookAuditLink className="sf-link link-quiet" location="footer-nav">Free Consultation</BookAuditLink></li>
                <li><Link className="sf-link link-quiet" href="/contact">Contact Us</Link></li>
                <li className="sf-location">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" strokeLinejoin="round" />
                    <circle cx="12" cy="9.5" r="2.5" />
                  </svg>
                  <span>
                    <span className="sr-only">Location: </span>
                    {site.location}
                  </span>
                </li>
              </ul>
            </section>
          </nav>
        </div>

        <div className="sf-bottom">
          <p>
            © <CurrentYear /> {site.legalName ?? site.name}. All rights reserved.
          </p>
          <ul className="sf-legal" aria-label="Legal">
            {legalNav.map((l) => (
              <li key={l.href}>
                <Link className="link-quiet" href={l.href}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <CookieSettingsLink />
            </li>
          </ul>
        </div>
      </div>

      {/* Typographic sign-off, decorative */}
      <div
        aria-hidden="true"
        data-text={site.name}
        className="footer-wordmark pointer-events-none select-none whitespace-nowrap px-[var(--gutter)] pb-4 text-center font-display font-semibold leading-[0.8] tracking-[-0.05em] text-white/[0.045]"
        style={{ fontSize: "clamp(3rem, 12.2vw, 13rem)" }}
      />
    </footer>
  );
}
