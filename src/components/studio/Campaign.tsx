import { adFor, channels, chosenChannels, journeys, nameOf, type Profile } from "@/data/studio/strategy";
import type { Business } from "@/data/studio/businesses";
import { StudioGlyph } from "./StudioGlyph";

/** Sample ad, written from the visitor's own answers. */
export function AdPreview({ p, biz }: { p: Profile; biz: Business }) {
  const ad = adFor(p, biz);
  const name = nameOf(p);
  return (
    <figure className="stu-ad" aria-label={`Sample ad for ${name}`}>
      <div className="stu-ad-by">
        <span aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
        <p><b>{name}</b><small>Sponsored</small></p>
      </div>
      <p className="stu-ad-body">{ad.body}</p>
      <div key={biz.id} className="stu-ad-art" data-model={biz.model}>
        <StudioGlyph name={biz.id} size={150} />
        <p>{ad.hook}</p>
      </div>
      <div className="stu-ad-foot">
        <small>{ad.place || biz.label}</small>
        <span>{ad.cta}</span>
      </div>
    </figure>
  );
}

/** The four moments between seeing the ad and coming back, with the channels that cover each. */
export function Journey({ p, biz, wide }: { p: Profile; biz: Business; wide?: boolean }) {
  const picked = p.goals.length ? chosenChannels(p) : [];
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
