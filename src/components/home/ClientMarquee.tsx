/* eslint-disable @next/next/no-img-element */
const CLIENTS = [
  { name: "Aven Row", src: "/clients/aven-row.png" },
  { name: "Nexora", src: "/clients/nexora.png" },
  { name: "Caspara", src: "/clients/caspara.png" },
  { name: "ezCater", src: "/clients/ezcater.png" },
  { name: "Apparel n Bags", src: "/clients/apparel-n-bags.png" },
  { name: "Client S", src: "/clients/client-s.png", hidden: true },
  { name: "Client Ring", src: "/clients/client-ring.png", hidden: true },
];

/** Each track repeats the set so one copy is always wider than the widest screen (no empty gap). */
const REPEAT = 4;

function Row({ reverse, offset }: { reverse?: boolean; offset: number }) {
  const base = [...CLIENTS.slice(offset), ...CLIENTS.slice(0, offset)];
  const list = Array.from({ length: REPEAT }, (_, r) => base.map((c) => ({ ...c, key: `${r}-${c.name}` }))).flat();
  return (
    <div className={`client-row${reverse ? " is-reverse" : ""}`} aria-hidden="true">
      {/* Two copies so the -50% translate loops seamlessly. */}
      {[0, 1].map((copy) => (
        <ul key={copy} className="client-track">
          {list.map((c) => (
            <li key={c.key} className="client-logo">
              <img src={c.src} alt="" loading="lazy" decoding="async" width={160} height={64} />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

/** "Trusted by" logo marquee: pure CSS transform animation (compositor only, no JS). */
export function ClientMarquee() {
  return (
    <section aria-labelledby="clients-heading" className="client-marquee border-t border-line">
      <p id="clients-heading" className="client-heading">Trusted by brands and teams at</p>
      <p className="sr-only">{CLIENTS.filter((c) => !c.hidden).map((c) => c.name).join(", ")}</p>
      <Row offset={0} />
      <Row reverse offset={3} />
    </section>
  );
}
