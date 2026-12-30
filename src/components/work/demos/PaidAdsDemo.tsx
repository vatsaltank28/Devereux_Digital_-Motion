"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { Logo } from "@/components/solutions/usePlayer";
import { AiGlyph } from "@/components/services/ai/AiGlyph";
import { ArrowRight, CheckIcon } from "@/components/ui/Icons";
import { DemoNote } from "@/components/ui/DemoNote";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { AdFlow } from "./AdFlow";
import "@/styles/paid-ads.css";

/**
 * Paid Advertising demo: choose a business and platform, guess the better of two ads, watch the campaign run
 * and move the budget. The brands are made up and every number is a sample.
 * The services listed beside it are the ones in data/included.ts ("paid-advertising"). Change them together.
 */

const STEPS = ["Plan", "Create", "Launch", "Improve"];

const WORK: { step: number; name: string; does: string }[] = [
  { step: 0, name: "Audience Research & Targeting", does: "Find who buys, and where they spend time" },
  { step: 0, name: "Campaign Setup & Management", does: "Build the campaign and set its budget" },
  { step: 1, name: "Ad Creative & Copywriting", does: "Design and write several ads to test" },
  { step: 2, name: "Landing Page Optimization", does: "Send clicks to a page that matches the ad" },
  { step: 2, name: "Conversion Tracking", does: "Record which ad led to each result" },
  { step: 2, name: "Retargeting Campaigns", does: "Bring back people who left without buying" },
  { step: 3, name: "Campaign Optimization", does: "Move the budget to what works" },
  { step: 3, name: "Performance Reporting", does: "Show results in plain language" },
];

type Key = "A" | "B";
interface Business { id: string; label: string; brand: string; cta: string; result: string; people: string; ads: Record<Key, { src: string; alt: string; head: string }>; best: Key; why: string }
const BUSINESSES: Business[] = [
  {
    id: "shop", label: "Online shop", brand: "Loomhouse", cta: "Shop now", result: "Sales", people: "People who buy everyday clothing online", best: "A",
    ads: { A: { src: "/studio/clothing-3.jpg", alt: "Person in a denim jacket with a green backpack", head: "The jacket you’ll wear all year" }, B: { src: "/studio/clothing-4.jpg", alt: "Close view of a denim jacket", head: "Quality clothing for everyone" } },
    why: "It shows the jacket being worn and says something specific. The other line could belong to any shop.",
  },
  {
    id: "gym", label: "Local gym", brand: "Ironwell", cta: "Book a visit", result: "Bookings", people: "Adults nearby who want to get fitter", best: "B",
    ads: { A: { src: "/studio/gym-1.jpg", alt: "Empty gym with bikes and weights", head: "A modern gym near you" }, B: { src: "/studio/gym-2.jpg", alt: "Person training with suspension straps", head: "Your first session is on us" } },
    why: "It shows a person training and gives a clear reason to visit. The other ad only shows a room.",
  },
  {
    id: "cafe", label: "Café", brand: "Corner Table", cta: "Order ahead", result: "Orders", people: "People near the café in the morning", best: "A",
    ads: { A: { src: "/studio/cafe-1.jpg", alt: "Hand holding a coffee with latte art", head: "Skip the queue. Coffee’s ready." }, B: { src: "/studio/cafe-2.jpg", alt: "Breakfast plates on a dark table", head: "Great food and drinks" } },
    why: "One coffee and one clear benefit are easy to take in while scrolling. The other ad says very little.",
  },
];

const PLATFORMS = [
  { name: "Meta", sub: "Facebook & Instagram", logo: "meta.svg", place: "Instagram" },
  { name: "Google", sub: "Search", logo: "googleads.svg", place: "Google" },
  { name: "TikTok", sub: "For You", logo: "tiktok.svg", place: "TikTok" },
  { name: "Snapchat", sub: "Between stories", logo: "snapchat.svg", place: "Snapchat" },
] as const;
type Platform = (typeof PLATFORMS)[number];

const DAYS = 7;
const BUDGET = 60;
/** Sample results for one day of the $60 budget. */
const REACH = 2400;
const perDay = (focused: boolean, again: boolean) => {
  const clicks = focused ? 44 : 21;
  return { reach: REACH, clicks, results: clicks * (again ? 0.085 : 0.05) };
};

function Ad({ b, k, platform }: { b: Business; k: Key; platform: Platform }) {
  const ad = b.ads[k];
  const full = platform.name === "TikTok" || platform.name === "Snapchat";
  const by = <span className="ax-by"><i aria-hidden="true">{b.brand[0]}</i><span><b>{b.brand}</b><small>Sponsored</small></span></span>;
  const image = <span className="ax-shot"><Image src={ad.src} alt={ad.alt} fill sizes="(max-width: 640px) 45vw, 17rem" className="ax-img" /></span>;
  return (
    <span className={cn("ax-ad", full && "is-full", platform.name === "Google" && "is-search")}>
      {platform.name === "Google" ? <>{by}<strong>{ad.head}</strong>{image}</> : full ? <>{image}<span className="ax-over">{by}<strong>{ad.head}</strong><em>{b.cta}</em></span></> : <>{by}{image}<span className="ax-line"><strong>{ad.head}</strong><em>{b.cta}</em></span></>}
    </span>
  );
}

function Switch({ on, onChange, title, text }: { on: boolean; onChange: () => void; title: string; text: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onChange} className="ax-switch">
      <span><b>{title}</b><small>{text}</small></span><i aria-hidden="true" />
    </button>
  );
}

export function PaidAdsDemo() {
  const [run, setRun] = useState(0);
  return <Demo key={run} again={run > 0} onRestart={() => setRun((n) => n + 1)} />;
}

function Demo({ again, onRestart }: { again: boolean; onRestart: () => void }) {
  const reduced = usePrefersReducedMotion();
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [biz, setBiz] = useState(BUSINESSES[0]!);
  const [platform, setPlatform] = useState<Platform>(PLATFORMS[0]);
  const [pick, setPick] = useState<Key | null>(null);
  const [focused, setFocused] = useState(false);
  const [retarget, setRetarget] = useState(false);
  /** One entry per finished day, so switching something on changes the days after it. */
  const [days, setDays] = useState<ReturnType<typeof perDay>[]>([]);
  const [moved, setMoved] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const seen = useRef(0);
  const started = useRef(false);

  const done = days.length >= DAYS;
  const running = step === 2 && !done;

  const go = (i: number) => {
    setStep(i);
    if (i > reached) {
      setReached(i);
      if (i === 1 && !started.current) { started.current = true; track("demo_start", { demo: "ads" }); }
    }
  };
  /** Anything that changes the campaign makes earlier results out of date. */
  const reset = () => { setDays([]); setMoved(false); setPick(null); setReached(0); };

  // The pressed button leaves with its screen, so focus moves to the new one.
  useEffect(() => {
    if (seen.current === step) return;
    seen.current = step;
    stage.current?.focus({ preventScroll: true });
    const top = stage.current?.closest(".ax")?.getBoundingClientRect().top ?? 0;
    if (top < 0) stage.current?.closest(".ax")?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [step]);
  useEffect(() => { if (again) stage.current?.focus({ preventScroll: true }); }, [again]);
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setDays((d) => [...d, perDay(focused, retarget)]), reduced ? 250 : 1500);
    return () => clearTimeout(t);
  }, [running, days, focused, retarget, reduced]);

  /** After the week has ended, a change starts a new one so its effect can be seen. */
  const flip = (set: (v: boolean) => void, v: boolean) => { set(v); if (done) { setDays([]); setMoved(false); setReached(2); } };

  const sum = (k: "reach" | "clicks" | "results") => Math.round(days.reduce((n, d) => n + d[k], 0));
  const results = sum("results");
  const spend = days.length * BUDGET;
  const win = Math.max(1, Math.round(results * 0.68));
  const lose = Math.max(1, results - win);
  const other: Key = biz.best === "A" ? "B" : "A";
  const cost = (n: number) => `$${(spend / 2 / n).toFixed(2)}`;
  const after = win * 2;
  const word = biz.result.toLowerCase();

  return (
    <div className="ax" role="group" aria-label="Paid advertising demo">
      <div className="ax-top">
        <ol className="ax-steps">
          {STEPS.map((s, i) => (
            <li key={s} className={cn(i < step && "is-done")}>
              <button type="button" disabled={i > reached} aria-current={i === step ? "step" : undefined} onClick={() => go(i)}><i aria-hidden="true">{i < step ? <CheckIcon size={14} strokeWidth={3} /> : i + 1}</i>{s}</button>
            </li>
          ))}
        </ol>
        <button type="button" onClick={onRestart} className="ax-restart"><AiGlyph name="refresh" size={16} />Restart</button>
      </div>

      <div className="ax-grid">
        <div ref={stage} tabIndex={-1} role="region" aria-label={`Step ${step + 1} of 4: ${STEPS[step]}`} className="ax-stage">
          <div key={step} className="ax-in">
            {step === 0 && (
              <>
                <h3>What are we advertising?</h3>
                <div role="group" aria-label="Business" className="ax-biz">
                  {BUSINESSES.map((b) => (
                    <button key={b.id} type="button" aria-pressed={b === biz} onClick={() => { setBiz(b); reset(); }}>
                      <Image src={b.ads[b.best].src} alt="" fill sizes="(max-width: 640px) 30vw, 15rem" className="ax-img" /><span>{b.label}</span>
                    </button>
                  ))}
                </div>
                <h3>Where should the ads run?</h3>
                <div role="group" aria-label="Platform" className="ax-plats">
                  {PLATFORMS.map((p) => (
                    <button key={p.name} type="button" aria-pressed={p === platform} onClick={() => { setPlatform(p); reset(); }}>
                      <span className="ax-mark"><Logo name={p.logo} size={22} /></span><span><b>{p.name}</b><small>{p.sub}</small></span>
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-primary ax-next" onClick={() => go(1)}>See the two ads <ArrowRight /></button>
              </>
            )}

            {step === 1 && (
              <>
                <h3>Which ad would you tap?</h3>
                <p className="ax-sub">We never rely on one ad. Pick the one you think will win on {platform.place}.</p>
                <div role="group" aria-label="Two ads to compare" className="ax-duel">
                  {(["A", "B"] as const).map((k) => (
                    <button key={k} type="button" aria-pressed={pick === k} onClick={() => { setPick(k); setDays([]); setMoved(false); setReached(1); }}>
                      <span className="ax-tag">Ad {k}</span><Ad b={biz} k={k} platform={platform} />
                    </button>
                  ))}
                </div>
                <button type="button" disabled={!pick} className="btn btn-primary ax-next" onClick={() => go(2)}>{pick ? "Launch both ads" : "Pick an ad to continue"} {pick && <ArrowRight />}</button>
              </>
            )}

            {step === 2 && (
              <>
                <div className="ax-head"><h3>{done ? "The first week is in" : "Your ads are live"}</h3><p className="ax-day"><i aria-hidden="true" className={cn(running && "is-live")} />Day {Math.min(DAYS, days.length + (done ? 0 : 1))} of {DAYS}</p></div>
                <div className="ax-map">
                  <AdFlow running={running} focused={focused} retarget={retarget} still={reduced} />
                  <span className="ax-stop is-people"><AiGlyph name="target" size={20} />People</span>
                  <span className="ax-stop is-ads">
                    {(["A", "B"] as const).map((k) => <span key={k} className="ax-thumb"><Image src={biz.ads[k].src} alt="" fill sizes="5rem" className="ax-img" /><b>{k}</b></span>)}
                  </span>
                  <span className="ax-stop is-site"><AiGlyph name="design" size={20} />Website</span>
                  <span className="ax-stop is-sale"><CheckIcon size={20} strokeWidth={2.6} />{biz.result}</span>
                </div>
                <dl className="ax-stats">
                  <div><dt>People reached</dt><dd>{sum("reach").toLocaleString("en-US")}</dd></div>
                  <div><dt>Clicks</dt><dd>{sum("clicks")}</dd></div>
                  <div className="is-key"><dt>{biz.result}</dt><dd>{results}</dd></div>
                  <div><dt>Spent</dt><dd>${spend}</dd></div>
                </dl>
                <div className="ax-switches">
                  <Switch on={focused} onChange={() => flip(setFocused, !focused)} title="Focus the audience" text={focused ? biz.people : "Showing to everyone"} />
                  <Switch on={retarget} onChange={() => flip(setRetarget, !retarget)} title="Bring visitors back" text={retarget ? "Reminding people who left" : "Visitors who leave are lost"} />
                </div>
                <div className="ax-row">
                  <button type="button" disabled={!done} className="btn btn-primary" onClick={() => go(3)}>{done ? <>See which ad won <ArrowRight /></> : "Collecting results"}</button>
                  {done && !(focused && retarget && days.every((d) => d.clicks === 44 && d.results > 3)) && <button type="button" className="btn btn-secondary" onClick={() => { setDays([]); setMoved(false); setReached(2); setFocused(true); setRetarget(true); stage.current?.focus({ preventScroll: true }); }}>Run it again with both on</button>}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h3>{moved ? "Now the budget works harder" : pick === biz.best ? `You called it. Ad ${biz.best} won.` : `Ad ${biz.best} won this one.`}</h3>
                <p className="ax-sub">{moved ? `With all of the $${spend} behind Ad ${biz.best}, this sample campaign goes from ${win + lose} to about ${after} ${word} a week.` : biz.why}</p>
                <ul className="ax-result">
                  {([biz.best, other] as const).map((k) => {
                    const n = k === biz.best ? (moved ? after : win) : moved ? 0 : lose;
                    return (
                      <li key={k} className={cn(k === biz.best && "is-win", moved && k === other && "is-off")}>
                        <span className="ax-thumb"><Image src={biz.ads[k].src} alt="" fill sizes="6rem" className="ax-img" /><b>{k}</b></span>
                        <div>
                          <p><b>{biz.ads[k].head}</b><span>{moved && k === other ? "Paused" : `${n} ${word}`}</span></p>
                          <span className="ax-bar" aria-hidden="true"><i style={{ transform: `scaleX(${n / after})` }} /></span>
                          <small>{moved ? (k === other ? "No more budget goes here" : `$${spend} a week`) : `${cost(n)} for each result`}</small>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {moved ? (
                  <div className="ax-end" role="status">
                    <p><b>In a real campaign, we repeat this every week.</b> New ads, new audiences, clear reports.</p>
                    <Link href="/contact?service=paid-advertising" className="btn btn-primary">Launch My Campaign <ArrowRight /></Link>
                  </div>
                ) : (
                  <button type="button" className="btn btn-primary ax-next" onClick={() => { setMoved(true); track("demo_complete", { demo: "ads" }); stage.current?.focus({ preventScroll: true }); }}>Move the budget to Ad {biz.best}</button>
                )}
              </>
            )}
          </div>
        </div>

        <aside className="ax-side" aria-labelledby="ax-side-title">
          <h3 id="ax-side-title">What our team does for you</h3>
          <ul>
            {WORK.map((w) => {
              const now = w.step === step && !(moved && step === 3);
              const past = w.step < step || (moved && step === 3);
              return (
                <li key={w.name} className={cn(now && "is-now", past && "is-past")}>
                  <i aria-hidden="true">{past && <CheckIcon size={14} strokeWidth={3} />}</i>
                  <span><b>{w.name}</b>{now && <small>{w.does}</small>}</span>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
      <DemoNote />
      <p className="ax-foot">Sample brands and numbers, not a forecast. Nothing here is sent or saved.</p>
    </div>
  );
}
