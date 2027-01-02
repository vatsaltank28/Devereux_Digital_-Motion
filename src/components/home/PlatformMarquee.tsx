/* eslint-disable @next/next/no-img-element */

/** Platforms and tools we work with, in the client's order. Full wordmarks live in /public/platforms. */
const PLATFORMS = [
  { name: "Meta", src: "/platforms/meta.svg" },
  { name: "Semrush", src: "/platforms/semrush.svg" },
  { name: "Shopify", src: "/platforms/shopify.svg" },
  { name: "OpenAI", src: "/platforms/openai.svg" },
  { name: "Zapier", src: "/platforms/zapier.svg" },
  { name: "Google Cloud", src: "/platforms/google-cloud.svg" },
];

/** Same sliding row as the client logos (ClientMarquee), with each name under its tile. Sits right above the footer. */
export function PlatformMarquee() {
  return (
    <section aria-labelledby="platforms-heading" className="client-marquee border-t border-line">
      <h2 id="platforms-heading" className="client-heading">Platforms &amp; Technology</h2>
      <div className="client-row">
        {[0, 1].map((copy) => (
          <ul key={copy} className="client-track" aria-hidden={copy === 1 || undefined}>
            {PLATFORMS.map((p) => (
              <li key={p.name} className="platform-item">
                <span className="client-logo"><img src={p.src} alt="" loading="lazy" decoding="async" width={160} height={64} /></span>
                <span className="platform-name">{p.name}</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
