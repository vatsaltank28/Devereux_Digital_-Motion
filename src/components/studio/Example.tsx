"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import type { Business, Model } from "@/data/studio/businesses";
import { searchIdea, thoughts, type Creative, type Find, type Shot } from "@/data/studio/creative";
import { adFor, channels, chosenChannels, creativeOf, formatOf, journeys, nameOf, type Profile } from "@/data/studio/strategy";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import "@/styles/studio-example.css";

const ICONS = {
  heart: "M12 20s-8-4.600-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.400 12 20 12 20z",
  talk: "M20 12a8 8 0 1 0-3 6.200L21 19l-1.500-3.500A8 8 0 0 0 20 12z",
  send: "M21 4L3 10.500l7 3.500 3.500 7zM10 14L21 4",
  save: "M6 4h12v16l-6-5-6 5z",
  find: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5",
  lock: "M7 11h10v9H7zM9 11V8a3 3 0 0 1 6 0v3",
  tick: "M5 13l4 4L19 7",
};
const Icon = ({ d }: { d: keyof typeof ICONS }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[d]} /></svg>;
const COLOR: Record<Model, string> = { booking: "#0b6e4f", visit: "#a33c1b", lead: "#17406d", store: "#1f5f8b", signup: "#1a56db", join: "#4a22c9", audience: "#b3202c" };

/** `w` is the drawn width in pixels: the photos are wide and crop to the height of their box. */
const Pic = ({ img, alt = "", x = 50, w = 720, className }: { img: string; alt?: string; x?: number; w?: number; className?: string }) => (
  <span className={cn("sx-pic", className)}><Image src={`/studio/${img}.jpg`} alt={alt} fill sizes={`${w}px`} style={{ objectPosition: `${x}% 40%` }} /></span>
);

/** Everything a scene needs. `next` moves the customer one stop on. */
interface Scene { name: string; p: Profile; biz: Business; c: Creative; paid: boolean; next: () => void }
const Go = ({ s, className = "sx-cta", children }: { s: Scene; className?: string; children: ReactNode }) => <button type="button" className={className} data-next onClick={s.next}>{children}</button>;
const Face = ({ s, photo }: { s: Scene; photo?: boolean }) => <span className="sx-face" aria-hidden="true">{photo ? <Pic img={s.c.shots[0]!.img} x={s.c.shots[0]!.x} w={128} /> : s.name.charAt(0).toUpperCase()}</span>;
const handle = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "") || "yourbusiness";
const Head = ({ s, sub, photo }: { s: Scene; sub: string; photo?: boolean }) => <div className="sx-head"><Face s={s} photo={photo} /><p><b>{handle(s.name)}</b><small>{sub}</small></p><span aria-hidden="true">···</span></div>;
const Bar = ({ s }: { s: Scene }) => <p className="sx-bar"><Icon d="lock" />{s.name}</p>;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/* ── First stop: where they find you ── */

function Post({ s, shot, at, of }: { s: Scene; shot: Shot; at: number; of: number }) {
  return (
    <>
      <Head s={s} sub={s.paid ? "Sponsored" : `Post ${at + 1} of the series`} />
      <div className="sx-shot"><Pic img={shot.img} alt={shot.alt} x={shot.x} /><p>{shot.head}</p><small>{at + 1}/{of}</small></div>
      <Go s={s} className="sx-strip">{adFor(s.p, s.biz).cta}<span aria-hidden="true">›</span></Go>
      <div className="sx-acts" aria-hidden="true"><Icon d="heart" /><Icon d="talk" /><Icon d="send" /><Icon d="save" /></div>
      <p className="sx-cap"><b>{handle(s.name)}</b> {shot.cap}</p>
    </>
  );
}

function Search({ s, find }: { s: Scene; find: Find }) {
  return (
    <div className="sx-search">
      <p className="sx-query"><Icon d="find" />{find.q}</p>
      <p className="sx-tabs" aria-hidden="true"><b>All</b><span>Images</span><span>Videos</span><span>News</span></p>
      <div className="sx-result">
        {s.paid && <b>Sponsored</b>}
        <div className="sx-site"><Face s={s} /><p>{s.name}<small>Official website</small></p></div>
        <Go s={s} className="sx-link">{find.head}</Go>
        <div className="sx-row"><p>{find.text}</p><Pic img={s.c.shots[0]!.img} x={s.c.shots[0]!.x} w={144} /></div>
      </div>
      <div className="sx-other" aria-hidden="true"><i /><i /><i /></div>
      <div className="sx-other" aria-hidden="true"><i /><i /><i /></div>
      <div className="sx-other" aria-hidden="true"><i /><i /><i /></div>
    </div>
  );
}

const Story = ({ s, shot }: { s: Scene; shot: Shot }) => (
  <div className="sx-story">
    <div className="sx-segs" aria-hidden="true"><i /><i /></div>
    <Head s={s} sub={s.paid ? "Sponsored" : s.c.item} />
    <Pic img={shot.img} alt={shot.alt} x={shot.x} />
    <div className="sx-low"><p className="sx-big">{shot.head}</p><p>{shot.cap}</p><Go s={s}>Save my spot</Go></div>
  </div>
);

const Clip = ({ s, shot }: { s: Scene; shot: Shot }) => (
  <div className="sx-full">
    <Pic img={shot.img} alt={shot.alt} x={shot.x} />
    <div className="sx-rail" aria-hidden="true"><Icon d="heart" /><Icon d="talk" /><Icon d="send" /><Icon d="save" /></div>
    <div className="sx-low"><p className="sx-big">{shot.head}</p><Go s={s} className="sx-who"><Face s={s} photo={s.biz.model === "audience"} />{handle(s.name)}{s.paid && <small>Sponsored</small>}</Go><p>{shot.cap}</p></div>
  </div>
);

/* ── Second to fourth stop ── */

const Lock = ({ s, day, title, text }: { s: Scene; day: string; title: string; text: string }) => (
  <div className="sx-full sx-lock">
    <Pic img={s.c.shots[1]!.img} x={s.c.shots[1]!.x} />
    <div className="sx-clock"><p>{day}</p><b>9:41</b></div>
    <div className="sx-note"><div><Face s={s} /><b>{s.name}</b><small>now</small></div><b>{title}</b><p>{text}</p></div>
    <Go s={s} className="sx-cta is-light">See it from the start</Go>
  </div>
);
const Chat = ({ s, lines, end, label, photo }: { s: Scene; lines: [mine: boolean, text: string][]; end: string; label: string; photo?: boolean }) => (
  <div className="sx-chat"><Head s={s} sub={label} photo={photo} /><div>{lines.map(([mine, text]) => <p key={text} className={mine ? "is-mine" : undefined}>{text}</p>)}</div><Go s={s}>{end}</Go></div>
);
const Done = ({ s, title, rows, cta, children }: { s: Scene; title: string; rows: [string, string][]; cta: string; children?: ReactNode }) => (
  <><Bar s={s} /><div className="sx-page"><span className="sx-tick"><Icon d="tick" /></span><p className="sx-big">{title}</p><dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>{children}<Go s={s}>{cta}</Go></div></>
);
const Options = ({ list, on }: { list: string[]; on: number }) => <p className="sx-opts">{list.map((o, i) => <span key={o} className={i === on ? "is-on" : undefined}>{o}</span>)}</p>;
const Pair = ({ s }: { s: Scene }) => <div className="sx-pair">{s.c.shots.slice(0, 2).map((x) => <Pic key={x.img} img={x.img} x={x.x} alt={x.alt} w={480} />)}</div>;
const ProfileScene = ({ s, following }: { s: Scene; following?: boolean }) => (
  <div className="sx-prof">
    <div className="sx-id"><Face s={s} photo /><p><b>{s.name}</b><small>{cap(s.p.offer.trim())}</small></p></div>
    <Go s={s} className={following ? "sx-cta is-grey" : "sx-cta"}>{following ? "Following" : "Follow"}</Go>
    {following ? (
      <div className="sx-next"><Pic img={s.c.shots.at(-1)!.img} x={s.c.shots.at(-1)!.x} /><p><small>Coming Tuesday</small>{s.c.next}</p></div>
    ) : (
      <><small>Pinned</small><div className="sx-pins">{s.c.shots.map((x) => <div key={x.tab}><Pic img={x.img} x={x.x} w={600} /><p>{x.head}</p></div>)}</div><p>New every Tuesday. Short, useful and free.</p></>
    )}
  </div>
);

type Stop = (s: Scene) => ReactNode;
const REST: Record<Model, [Stop, Stop, Stop]> = {
  store: [
    (s) => <><Bar s={s} /><div className="sx-page"><Pic img={s.c.product ?? s.c.shots[1]!.img} alt={s.c.item} x={s.c.product ? 50 : s.c.shots[1]!.x} w={560} className="is-tall" /><p className="sx-name">{s.c.item}</p><p><b>{s.c.price}</b> <small>{s.c.digital ? "Yours to download right away." : "Free returns for 30 days."}</small></p>{s.c.options && <Options list={s.c.options} on={1} />}<Go s={s}>Add to bag</Go></div></>,
    (s) => <Done s={s} title={s.c.digital ? "Thank you. It is ready." : "Thank you. It is on its way."} rows={[[s.c.item, s.c.price ?? ""], s.c.digital ? ["Download", "Ready now"] : ["Arrives", "Thursday"], s.c.digital ? ["Lost the file?", "Get it again, free"] : ["Not right?", "Send it back free"]]} cta={s.c.digital ? "Download" : "Track my order"}><Pair s={s} /></Done>,
    (s) => <Lock s={s} day="A few weeks later" title={s.c.back[0]} text={s.c.back[1]} />,
  ],
  booking: [
    (s) => <><Bar s={s} /><div className="sx-page"><Pic img={s.c.shots[1]!.img} alt={s.c.shots[1]!.alt} x={s.c.shots[1]!.x} w={560} className="is-tall" /><p className="sx-name">{s.c.item}</p><p>Choose a time on Thursday</p><Options list={["9:30", "12:00", "5:30", "6:15"]} on={2} /><Go s={s}>Book Thursday at 5:30</Go></div></>,
    (s) => <Done s={s} title="You are booked in." rows={[[s.c.item, "Thursday, 5:30 pm"], ["Reminder", "The day before"], ["Plans changed?", "Move it online"]]} cta="Add to my calendar"><Pair s={s} /></Done>,
    (s) => <Lock s={s} day="Some weeks later" title={s.c.back[0]} text={s.c.back[1]} />,
  ],
  visit: [
    (s) => <><div className="sx-page"><Pair s={s} /><p className="sx-name">{s.name}</p><p>{cap(s.p.offer.trim())}</p><dl><div><dt>Today</dt><dd>Open until late</dd></div><div><dt>From you</dt><dd>6 minutes on foot</dd></div><div><dt>Good to know</dt><dd>{s.c.item}</dd></div></dl><Go s={s}>Get directions</Go></div></>,
    (s) => <div className="sx-full"><Pic img={s.c.shots[0]!.img} x={s.c.shots[0]!.x} /><div className="sx-low"><p className="sx-big">You have arrived.</p><p>Good to see you at {s.name}. Come on in.</p><Go s={s}>Save this place</Go></div></div>,
    (s) => <Lock s={s} day="Two weeks later" title={s.c.back[0]} text={s.c.back[1]} />,
  ],
  lead: [
    (s) => <><Bar s={s} /><div className="sx-page"><p className="sx-big">{s.c.shots[0]!.head}</p><p>{cap(s.p.offer.trim())}</p><Pic img={s.c.shots[0]!.img} alt={s.c.shots[0]!.alt} x={s.c.shots[0]!.x} w={560} className="is-tall" /><p className="sx-field">Name</p><p className="sx-field">What do you need help with?</p><Go s={s}>Send my question</Go></div></>,
    (s) => <Chat s={s} label="Replying to your question" lines={[[true, "Hello, I would like to talk about this. Where do we start?"], [false, "Thanks for writing. A short call is easiest. Does tomorrow at ten suit you?"], [true, "Ten is perfect."]]} end="Confirm tomorrow at ten" />,
    (s) => <Lock s={s} day="Some months later" title={s.c.back[0]} text={s.c.back[1]} />,
  ],
  signup: [
    (s) => <><Bar s={s} /><div className="sx-page"><p className="sx-big">{s.c.shots[0]!.head}</p><p>{s.c.shots[0]!.cap}</p><Pic img={s.c.shots[0]!.img} alt={s.c.shots[0]!.alt} x={s.c.shots[0]!.x} w={560} className="is-tall" /><Go s={s}>{adFor(s.p, s.biz).cta}</Go></div></>,
    (s) => <div className="sx-app"><p className="sx-big">Welcome. Start here.</p><p>Three small steps, about five minutes.</p><ol>{s.c.steps?.map((x, i) => <li key={x} className={i ? undefined : "is-on"}><span aria-hidden="true">{i + 1}</span>{x}</li>)}</ol><Pic img={s.c.shots[1]!.img} x={s.c.shots[1]!.x} w={560} className="is-tall" /><Go s={s}>{s.c.steps?.[0]}</Go></div>,
    (s) => <div className="sx-page sx-mail"><p className="sx-big">{s.c.back[0]}</p><div className="sx-site"><Face s={s} /><p>{s.name}<small>to me</small></p></div><Pic img={s.c.shots[0]!.img} x={s.c.shots[0]!.x} w={560} className="is-tall" /><p>{s.c.back[1]}</p><Go s={s}>See it from the start</Go></div>,
  ],
  join: [
    (s) => <div className="sx-dark"><Pic img={s.c.shots[1]!.img} alt={s.c.shots[1]!.alt} x={s.c.shots[1]!.x} w={560} className="is-tall" /><small>You have been invited to join</small><p className="sx-big">{s.name}</p><p><b>{s.c.event?.[0]}</b>{s.c.event?.[1]}</p><Go s={s}>Accept invite</Go></div>,
    (s) => <div className="sx-dark"><p className="sx-name"># welcome</p><ul>{(["Host", "You", "Sam"] as const).map((who, i) => <li key={who}><span aria-hidden="true">{who[0]}</span><p><b>{who}</b>{s.c.chat?.[i]}</p></li>)}</ul><Go s={s}>Join in</Go></div>,
    (s) => <Lock s={s} day="The week after" title={s.c.back[0]} text={s.c.back[1]} />,
  ],
  audience: [
    (s) => <ProfileScene s={s} />,
    (s) => <ProfileScene s={s} following />,
    (s) => <Chat s={s} photo label="Active today" lines={(s.c.chat ?? []).map((t, i) => [i !== 1, t])} end="See it from the start" />,
  ],
};

const Later = ({ s, stop }: { s: Scene; stop: number }) => REST[s.biz.model][stop - 1]!(s);

const FORMAT = {
  post: { set: "One idea, different settings", think: "Stops at a real moment, not a studio shot." },
  search: { set: "Different searches, different answers", think: "Searches with a real need and sees it answered." },
  story: { set: "Two stories, one event", think: "Sees a reason to turn up, not a page to browse." },
  clip: { set: "One series, different openings", think: "Stops at a direct first line." },
};

/** The first channel, shown as a working campaign: change the creative, or tap through the phone as the customer. */
export function ExampleView({ p, biz, titleRef }: { p: Profile; biz: Business; titleRef: React.Ref<HTMLHeadingElement> }) {
  const [stop, setStop] = useState(0);
  const [pick, setPick] = useState(0);
  const phone = useRef<HTMLDivElement>(null);
  const tapped = useRef(false);
  const channel = channels[chosenChannels(p)[0]!];
  const format = formatOf(channel.id, biz.model);
  const c = creativeOf(p);
  const search = format === "search";
  const say = [FORMAT[format].think, ...thoughts[biz.model]];

  // The tapped button is replaced by the next screen, so focus moves to that screen's button.
  useEffect(() => {
    if (!tapped.current) return;
    tapped.current = false;
    phone.current?.querySelector<HTMLElement>("[data-next]")?.focus({ preventScroll: true });
  }, [stop]);

  const go = (to: number) => {
    track("studio_example", { channel: channel.id, stop: to });
    setStop(to);
  };
  const s: Scene = { name: nameOf(p), p, biz, c, paid: channel.paid, next: () => { tapped.current = true; go((stop + 1) % 4); } };
  const shot = c.shots[pick] ?? c.shots[0]!;
  const scene = stop ? <Later s={s} stop={stop} />
    : search ? <Search s={s} find={c.finds[pick] ?? c.finds[0]!} />
    : format === "story" ? <Story s={s} shot={shot} />
    : format === "clip" ? <Clip s={s} shot={shot} />
    : <Post s={s} shot={shot} at={c.shots.indexOf(shot)} of={c.shots.length} />;

  return (
    <div className="stx" style={{ "--c": COLOR[biz.model] } as React.CSSProperties}>
      <div className="stx-left">
        <figure className="stx-phone" ref={phone} aria-label={`Sample screen, step ${stop + 1} of 4: ${journeys[biz.model][stop]}`}>
          <div className="stx-status" aria-hidden="true"><b>9:41</b><i /><span /></div>
          <div key={stop} className="stx-screen">{scene}</div>
        </figure>
      </div>
      <div>
        <p className="stu-lead mt-0!">{channel.name}, the way we would do it</p>
        <h1 ref={titleRef} tabIndex={-1} className="stu-title mt-2">{search ? searchIdea.idea : c.idea}</h1>
        <p className="stu-lead">{search ? searchIdea.why : c.why}</p>
        <h2 id="stx-set" className="stu-sub mt-8">{FORMAT[format].set}</h2>
        <div className="stx-set" role="group" aria-labelledby="stx-set">
          {(search ? c.finds : c.shots).map((x, i) => (
            <button key={x.tab} type="button" aria-pressed={pick === i} onClick={() => { setPick(i); setStop(0); }}>
              {"img" in x && <Pic img={x.img} x={x.x} w={240} />}<span>{x.tab}</span>
            </button>
          ))}
        </div>
        <h2 id="stx-walk" className="stu-sub mt-8">Follow the customer</h2>
        <div className="stx-walk" role="group" aria-labelledby="stx-walk">
          {journeys[biz.model].map((label, i) => (
            <button key={label} type="button" aria-pressed={stop === i} onClick={() => go(i)}><i aria-hidden="true">{i + 1}</i><span><b>{label}</b>{say[i]}</span></button>
          ))}
        </div>
        <p className="stu-note mt-5">A sample with stock photos and example details. Yours would use your own business and people.</p>
        <p className="sr-only" role="status">{stop > 0 && `Step ${stop + 1} of 4: ${journeys[biz.model][stop]}`}</p>
      </div>
    </div>
  );
}
