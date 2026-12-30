/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

/** `hidden` = no confirmed public name yet, so the logo is shown without one. `href` only when a case study exists.
 * `dark` = light artwork that needs a dark tile.
 * Real clients only: the marketing demonstration brands (marketingCaseStudies.ts) must not be listed here. */
const CLIENTS: { name: string; src: string; href?: string; hidden?: boolean; dark?: boolean }[] = [
  { name: "Aven Row", src: "/clients/aven-row.png", href: "/work/aven-row-fashion-store" },
  { name: "Caspara", src: "/clients/caspara.png", href: "/work/caspara-product-page-redesign" },
  { name: "ezCater", src: "/clients/ezcater.png", href: "/work/ezcater" },
  { name: "Apparel n Bags", src: "/clients/apparel-n-bags.png", href: "/work/apparelnbags" },
  { name: "Cavance", src: "/clients/cavance.png", href: "/work/cavance", dark: true },
  { name: "Client S", src: "/clients/client-s.png", hidden: true },
  { name: "Client Ring", src: "/clients/client-ring.png", hidden: true },
  { name: "MS Visuals", src: "/clients/ms-visuals.png", dark: true },
  { name: "Client 2R", src: "/clients/client-2r.png", hidden: true, dark: true },
  { name: "Client Rabbit", src: "/clients/client-rabbit.png", hidden: true },
];

/**
 * One line of client logos sliding left to right. The second copy only makes the loop seamless; visitors who
 * prefer reduced motion get a single still row.
 */
export function ClientMarquee() {
  return (
    <section aria-labelledby="clients-heading" className="client-marquee border-t border-line">
      <h2 id="clients-heading" className="client-heading">Trusted by Brands and Teams.</h2>
      <div className="client-row">
        {[0, 1].map((copy) => (
          <ul key={copy} className="client-track" aria-hidden={copy === 1 || undefined}>
            {CLIENTS.map((c) => {
              const logo = <img src={c.src} alt={c.hidden ? "" : c.name} loading="lazy" decoding="async" width={160} height={64} />;
              return (
                <li key={c.name} className={c.dark ? "client-logo is-dark" : "client-logo"}>
                  {c.href ? <Link href={c.href} tabIndex={copy === 1 ? -1 : undefined} aria-label={`${c.name} case study`}>{logo}</Link> : logo}
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </section>
  );
}
