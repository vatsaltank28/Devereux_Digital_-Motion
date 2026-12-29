import Image from "next/image";
import { adFor, channels, creativeOf, journeys, nameOf, organicOnly, type ChannelId, type Profile } from "@/data/studio/strategy";
import type { Business } from "@/data/studio/businesses";

/** Sample ad, written from the visitor's own answers. */
export function AdPreview({ p, biz, priority }: { p: Profile; biz: Business; priority?: boolean }) {
  const ad = adFor(p, biz);
  const name = nameOf(p);
  const [shot] = creativeOf(p).shots;
  const unpaid = organicOnly(p);
  return (
    <figure className="stu-ad" aria-label={`Sample ${unpaid ? "post" : "ad"} for ${name}`}>
      <div className="stu-ad-by">
        <span aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
        <p><b>{name}</b><small>{unpaid ? "Sample post" : "Sponsored"}</small></p>
      </div>
      <p className="stu-ad-body">{ad.body}</p>
      <div className="stu-ad-art">
        <Image src={`/studio/${shot!.img}.jpg`} alt={shot!.alt} fill sizes="560px" priority={priority} style={{ objectPosition: `${shot!.x}% 35%` }} />
        <p>{ad.hook}</p>
      </div>
      <div className="stu-ad-foot">
        <small>{ad.place || biz.label}</small>
        <span>{ad.cta}</span>
      </div>
    </figure>
  );
}

/** The four moments between seeing the business and coming back, with the channels that cover each when given. */
export function Journey({ biz, picked = [], wide }: { biz: Business; picked?: ChannelId[]; wide?: boolean }) {
  return (
    <ol key={biz.model} className={wide ? "stu-journey is-wide" : "stu-journey"}>
      {journeys[biz.model].map((label, i) => {
        const on = picked.filter((id) => channels[id].stage === i).map((id) => channels[id].name);
        return (
          <li key={label} style={{ "--i": i } as React.CSSProperties}>
            <b>{label}</b>
            {on.length > 0 && <small>{on.join(", ")}</small>}
          </li>
        );
      })}
    </ol>
  );
}
