"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import { Choice, DemoFrame, Done, useJourney, type DemoProps } from "./kit";
import "@/styles/solutions.css";
import "@/styles/marketing-demos.css";

/**
 * Paid Advertising demo: the visitor runs a week of ads for a sample drinks brand.
 *
 * Platform rules checked against the platforms' own help pages, December 2026:
 * - Google responsive search ads: headlines up to 30 characters, descriptions up to 90. Position depends on the bid
 *   together with ad and landing page quality (support.google.com/google-ads/answer/7684791 and /1722122).
 * - Meta auction: highest total value wins, from bid, estimated action rate and ad quality. Learning usually ends after
 *   about 50 results in the week after the last significant edit (facebook.com/business/help 430291176997542, 112167992830700).
 * - TikTok learning usually settles after about 25 results or 7 days (ads.tiktok.com/help/article/learning-phase).
 * Costs, scores and results are sample numbers.
 */

const STEPS = ["Set up", "Ad", "Auction", "First week", "Improve"];
const PLATFORMS = ["Google Search", "Meta", "TikTok"] as const;
type Platform = (typeof PLATFORMS)[number];
const GOALS = ["Online sales", "Office enquiries"] as const;
const BUDGETS = [30, 60, 120] as const;
const BIDS = ["Low", "Medium", "High"] as const;
const BID = { Low: 4, Medium: 6, High: 9 };

const INFO: Record<Platform, { logo: string; place: string; moment: string; factors: [string, string, string]; target?: number; learn: string }> = {
  "Google Search": { logo: "googleads.svg", place: "Google Search", moment: "Someone searches “cold brew delivery”", factors: ["Bid", "Expected clicks", "Ad and page quality"], learn: "Automated bidding learns from each result you track." },
  Meta: { logo: "meta.svg", place: "Instagram feed", moment: "Someone opens Instagram", factors: ["Bid", "Likely to act", "Ad quality"], target: 50, learn: "Meta usually settles after about 50 results in the week since the last big edit." },
  TikTok: { logo: "tiktok.svg", place: "TikTok, For You", moment: "Someone opens TikTok", factors: ["Bid", "Likely to act", "Ad quality"], target: 25, learn: "TikTok usually settles after about 25 results or 7 days." },
};

/** act and quality are out of 10; cost multiplies the price of a result. */
const HEADLINES = [
  { text: "Cold Brew, Delivered Weekly", act: 9, quality: 9, cost: 1, verdict: "Says exactly what it is." },
  { text: "Quality You Can Trust", act: 5, quality: 6, cost: 1.5, verdict: "Could be about anything, so fewer people act." },
  { text: "You Won’t Believe This Coffee", act: 4, quality: 2, cost: 2, verdict: "Clickbait. Platforms mark this down." },
] as const;
const BODY = {
  "Online sales": "Smooth cold brew in cans, sent to your door. Change or stop your box any time.",
  "Office enquiries": "Cold brew for the office fridge. Tell us your team size and get a quote.",
};
const SECOND = {
  search: { label: "Page after the click", options: ["Cold brew page", "Home page"] as const, note: "A page that matches the ad improves its quality." },
  social: { label: "Creative", options: ["Pour clip", "Product photo"] as const, note: "Showing the product in use gives people a reason to stop." },
};
const RIVALS = [{ name: "Big Bean Co", bid: 10, act: 3, quality: 4 }, { name: "Local Roasters", bid: 6, act: 5, quality: 5 }];
const value = (r: { bid: number; act: number; quality: number }) => r.bid * r.act + r.quality * 3;
/** Cost per result against its settled level, day by day after launch or a big edit. */
const DAYS = [1.6, 1.35, 1.2, 1.1, 1, 0.95, 0.95];
const money = (n: number) => `$${n.toFixed(2)}`;

/** The sample product, drawn so the ad can move: a can that pours into a glass, or a still can. */
function Scene({ clip }: { clip: boolean }) {
  return (
    <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" className={cn("pa-scene", clip && "is-clip")} aria-hidden="true">
      <rect width="320" height="240" fill="#f2b441" />
      <circle cx="160" cy="132" r="104" fill="#f7cd77" />
      <rect y="196" width="320" height="44" fill="#d9902a" />
      {clip && (
        <g>
          <path className="pa-stream" d="M168 84 C178 96 180 112 180 176" fill="none" stroke="#3b1d10" strokeWidth="7" strokeLinecap="round" />
          <clipPath id="pa-glass"><path d="M148 122h66l-7 78h-52z" /></clipPath>
          <g clipPath="url(#pa-glass)"><rect className="pa-fill" x="140" y="136" width="82" height="70" fill="#3b1d10" /><rect className="pa-ice" x="162" y="138" width="17" height="17" rx="3" fill="#fff" opacity=".55" /><rect className="pa-ice is-b" x="184" y="144" width="15" height="15" rx="3" fill="#fff" opacity=".45" /></g>
          <path d="M148 122h66l-7 78h-52z" fill="#fff" fillOpacity=".22" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
        </g>
      )}
      <g className="pa-can" transform={clip ? undefined : "translate(124 62)"}>
        <rect width="72" height="132" rx="13" fill="#123c36" />
        <rect y="8" x="6" width="60" height="7" rx="3.500" fill="#d7dedb" /><rect y="117" x="6" width="60" height="7" rx="3.500" fill="#d7dedb" />
        <path d="M0 78c18-14 28 12 46 0 10-7 18-6 26-2v28H0z" fill="#f2b441" />
        <text x="36" y="50" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700" fontFamily="var(--font-display)">Tidewell</text>
        <text x="36" y="64" textAnchor="middle" fill="#cfe0dc" fontSize="8" fontFamily="var(--font-body)">cold brew</text>
      </g>
    </svg>
  );
}

function AdView({ platform, headline, goal, second }: { platform: Platform; headline: string; goal: (typeof GOALS)[number]; second: 0 | 1 }) {
  const cta = goal === "Online sales" ? "Shop now" : "Get quote";
  if (platform === "Google Search")
    return (
      <div className="pa-ad pa-google" key="g">
        <p className="pa-query">cold brew delivery</p>
        <small className="pa-spon">Sponsored</small>
        <p className="pa-site"><i aria-hidden="true">T</i><span>Tidewell<small>tidewell.example{second === 0 ? " › cold-brew" : ""}</small></span></p>
        <strong key={headline} className="md-in">{headline}</strong>
        <p>{BODY[goal]}</p>
      </div>
    );
  if (platform === "TikTok")
    return (
      <div className="pa-ad pa-tiktok" key="t">
        <Scene clip={second === 0} />
        <div className="pa-tt"><b>Tidewell</b><p key={headline} className="md-in">{headline}</p><small>Sponsored</small><span className="pa-cta">{cta}</span></div>
      </div>
    );
  return (
    <div className="pa-ad pa-meta" key="m">
      <p className="pa-site"><i aria-hidden="true">T</i><span>tidewell<small>Sponsored</small></span></p>
      <Scene clip={second === 0} />
      <p className="pa-bar"><b key={headline} className="md-in">{headline}</b><span className="pa-cta">{cta}</span></p>
      <p>{BODY[goal]}</p>
    </div>
  );
}

export function PaidAdsDemo() {
  const [run, setRun] = useState(0);
  return <Demo key={run} onRestart={() => setRun((n) => n + 1)} />;
}

function Demo({ onRestart }: DemoProps) {
  const j = useJourney();
  const { step, go, note } = j;
  const reduced = usePrefersReducedMotion();
  const [platform, setPlatform] = useState<Platform>("Meta");
  const [goal, setGoal] = useState<(typeof GOALS)[number]>("Online sales");
  const [budget, setBudget] = useState<(typeof BUDGETS)[number]>(120);
  const [head, setHead] = useState(1);
  const [second, setSecond] = useState<0 | 1>(1);
  const [bid, setBid] = useState<(typeof BIDS)[number]>("Medium");
  /** Auction: 0 not run, 1 to 3 factors revealed, 4 ranked. */
  const [phase, setPhase] = useState(0);
  const [day, setDay] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [editDay, setEditDay] = useState(0);
  const [paused, setPaused] = useState<"A" | "B" | null>(null);
  const [scaled, setScaled] = useState<"steps" | "double" | null>(null);

  const info = INFO[platform];
  const h = HEADLINES[head]!;
  const extra = platform === "Google Search" ? SECOND.search : SECOND.social;

  // Any change to the campaign makes earlier results out of date, so they are cleared.
  const clear = () => { setPhase(0); setDay(0); setEditDay(0); setPlaying(false); setPaused(null); setScaled(null); };
  const change = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); clear(); };

  /* Auction */
  const you = { name: "Tidewell", bid: BID[bid], act: h.act - (second ? 2 : 0), quality: h.quality - (second && h.quality > 2 ? 1 : 0) };
  const rows = [RIVALS[0]!, you, RIVALS[1]!];
  const ranked = [...rows].sort((a, b) => value(b) - value(a));
  const won = ranked[0] === you;
  const shown = reduced && phase ? 4 : phase;
  useEffect(() => {
    if (!phase || phase >= 4 || reduced) return;
    const t = setTimeout(() => setPhase((n) => n + 1), 750);
    return () => clearTimeout(t);
  }, [phase, reduced]);

  /* First week */
  const settled = (goal === "Online sales" ? 16 : 8) * h.cost * (second ? 1.2 : 0.9);
  const length = editDay + 7;
  const today = reduced && playing ? length : day;
  const daily = Array.from({ length }, (_, d) => settled * DAYS[d < editDay ? d : d - editDay]!);
  const count = (from: number, to: number) => Math.round(daily.slice(from, to).reduce((n, c) => n + budget / c, 0));
  const results = count(0, today);
  const since = count(editDay, today);
  const spend = budget * today;
  const finished = today === length;
  const stable = finished && (!info.target || since >= info.target || platform === "TikTok");
  useEffect(() => {
    if (!playing || reduced || day >= length) return;
    const t = setTimeout(() => setDay((d) => d + 1), 800);
    return () => clearTimeout(t);
  }, [playing, reduced, day, length]);

  /* Improve: the same spend went to two ads. The clear headline wins; otherwise the second ad does. */
  const best = head === 0 ? "A" : "B";
  const share = Math.round(results * 0.62);
  const perAd = { A: best === "A" ? share : results - share, B: best === "B" ? share : results - share };
  const bestCost = spend / 2 / Math.max(1, perAd[best]);

  const status = !phase ? "Draft" : !playing ? "Ready" : !finished ? "Learning" : stable ? "Active" : "Learning limited";
  const top = Math.max(...daily) * 1.08;
  const points = daily.slice(0, today).map((c, d) => `${20 + (d * 280) / (length - 1)},${112 - (c / top) * 92}`);

  const hints = [
    "Choose where to advertise, the goal and a daily budget.",
    head === 0 && second === 0 ? "A clear ad with the right follow through. Send it to auction." : "This draft is weak. Try the other options and watch the ad.",
    shown < 4 ? "Every time an ad can show, an auction decides which one." : won ? (you.bid < 10 ? "You won with a lower bid than Big Bean Co. Relevance counts." : "You won.") : "You lost. Paying more helps less than a better ad.",
    !playing ? "Start the week and watch the cost of each result." : !finished ? "Costs jump around while the platform learns. Try not to edit." : stable ? "Costs have settled. Now compare the ads." : "Too few results to settle. A bigger budget or a goal that happens more often would help.",
    scaled === "steps" ? "That is a full campaign cycle. We repeat it every week." : paused ? "Now decide what to do with the budget." : "Two ads shared the spend. Pause the weaker one.",
  ];

  return (
    <DemoFrame
      title="Paid advertising campaign demo"
      brand="ads"
      steps={STEPS}
      journey={j}
      onRestart={onRestart}
      hint={hints[step]!}
      place={step === 1 ? info.place : "Tidewell ad account"}
      panel={
        <dl className="md-stats pa-stats">
          <div><dt>Status</dt><dd className={cn("pa-status", status === "Active" && "is-good", status === "Learning limited" && "is-bad")}>{status}</dd></div>
          <div><dt>Spend</dt><dd>${spend}</dd></div>
          <div><dt>{goal === "Online sales" ? "Sales" : "Enquiries"}</dt><dd>{results}</dd></div>
          <div><dt>Cost per result</dt><dd>{results ? money(spend / results) : "–"}</dd></div>
        </dl>
      }
    >
      {step === 0 && (
        <div className="md-stack">
          <h3>Tidewell sells cold brew in cans</h3>
          <Choice label="Where to advertise" options={PLATFORMS} value={platform} onChange={change(setPlatform)} />
          <Choice label="Goal" options={GOALS} value={goal} onChange={change(setGoal)} />
          <Choice label="Daily budget" options={BUDGETS.map((b) => `$${b}`)} value={`$${budget}`} onChange={change((v: string) => setBudget(Number(v.slice(1)) as (typeof BUDGETS)[number]))} />
          <button type="button" className="md-btn" onClick={() => { note({ logo: info.logo, text: `${platform} campaign created for ${goal.toLowerCase()}` }, { logo: "googletagmanager.svg", text: "Conversion tracking checked before launch" }); go(1); }}>Create the ad</button>
        </div>
      )}

      {step === 1 && (
        <div className="pa-build">
          <AdView platform={platform} headline={h.text} goal={goal} second={second} />
          <div className="md-stack">
            <Choice label="Headline" options={HEADLINES.map((x) => x.text)} value={h.text} onChange={change((v: string) => setHead(HEADLINES.findIndex((x) => x.text === v)))} />
            <p className="pa-note">{h.verdict}{platform === "Google Search" && ` ${h.text.length} of 30 characters.`}</p>
            <Choice label={extra.label} options={extra.options as readonly string[]} value={extra.options[second]} onChange={change((v: string) => setSecond((extra.options as readonly string[]).indexOf(v) as 0 | 1))} />
            <p className="pa-note">{extra.note}</p>
            <button type="button" className="md-btn" onClick={() => { note({ icon: "check", text: "Ad approved in review" }); go(2); }}>Enter the auction</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="md-stack">
          <h3>{info.moment}</h3>
          <Choice label="Your bid" options={BIDS} value={bid} onChange={change(setBid)} />
          <ul className="pa-auction" aria-label="Advertisers in this auction">
            {rows.map((r, i) => {
              const rank = ranked.indexOf(r);
              const bars = [r.bid, r.act, r.quality];
              return (
                <li key={r.name} className={cn(r === you && "is-you", shown === 4 && rank === 0 && "is-won")} style={{ transform: shown === 4 ? `translateY(${(rank - i) * 100}%)` : undefined }}>
                  <div>
                    <b>{r.name}{r === you && <small> you</small>}</b>
                    <dl>{info.factors.map((f, k) => <div key={f}><dt>{f}</dt><dd><i style={{ transform: `scaleX(${shown > k ? bars[k]! / 10 : 0})` }} /><span className="sr-only">{shown > k ? `${bars[k]} of 10` : "not shown yet"}</span></dd></div>)}</dl>
                    <strong>{shown === 4 ? value(r) : ""}</strong>
                  </div>
                </li>
              );
            })}
          </ul>
          <p role="status" className="pa-note">{shown === 4 ? (won ? "Tidewell has the highest total value, so its ad is shown." : `${ranked[0]!.name} has the highest total value, so its ad is shown.`) : "Simplified: real auctions weigh more signals and run in an instant."}</p>
          <div className="md-row">
            {shown === 4 && won ? (
              <button type="button" className="md-btn" onClick={() => { note({ icon: "launch", text: "Auction won: ads are live" }); go(3); }}>Run it for a week</button>
            ) : (
              <button type="button" className="md-btn" disabled={shown > 0 && shown < 4} onClick={() => setPhase(1)}>{shown === 4 ? "Run it again" : shown ? "Running" : "Run the auction"}</button>
            )}
            {shown === 4 && !won && <button type="button" className="md-btn is-quiet" onClick={() => { note({ icon: "refresh", text: "Auction lost: ad sent back for changes" }); go(1); }}>Improve the ad</button>}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="md-stack">
          <h3>{!playing ? "Ready for the first week" : finished ? `After ${length} days` : `Day ${Math.max(1, today)}`}</h3>
          <figure className="pa-chart">
            <figcaption>Cost per result, by day</figcaption>
            <svg viewBox="0 0 320 124" role="img" aria-label={today ? `Cost per result went from ${money(daily[0]!)} on day 1 to ${money(daily[today - 1]!)} on day ${today}` : "No results yet"}>
              <path d="M20 112h280M20 66h280M20 20h280" className="pa-rule" />
              {editDay > 0 && today > editDay && <path d={`M${20 + (editDay * 280) / (length - 1)} 14v98`} className="pa-edit" />}
              {points.length > 1 && <polyline points={points.join(" ")} />}
              {points.map((pt, i) => { const [x, y] = pt.split(","); return <circle key={i} cx={x} cy={y} r={i === points.length - 1 ? 5 : 3} />; })}
            </svg>
          </figure>
          {info.target ? (
            <div>
              <p className="md-label">Results since launch or the last big edit: {since} (about {info.target} needed)</p>
              <div className="pa-meter" aria-hidden="true"><i style={{ transform: `scaleX(${Math.min(1, since / info.target)})` }} /></div>
            </div>
          ) : null}
          <p className="pa-note">{info.learn}</p>
          <div className="md-row">
            {!phase || !won ? (
              <button type="button" className="md-btn" onClick={() => go(2)}>Run the auction first</button>
            ) : !playing ? (
              <button type="button" className="md-btn" onClick={() => { setPlaying(true); note({ icon: "trend", text: "Learning started" }); }}>Start the week</button>
            ) : !finished ? (
              <button type="button" className="md-btn is-quiet" disabled={editDay > 0 || today < 2} onClick={() => { setEditDay(today); note({ icon: "refresh", text: "Big edit made: learning started again" }); }}>{editDay ? "Learning again" : "Change the ad now"}</button>
            ) : (
              <>
                <button type="button" className="md-btn" onClick={() => { note(stable ? { icon: "check", text: "Learning finished: costs are steady" } : { icon: "target", text: "Learning limited: too few results for this budget" }); go(4); }}>Compare the ads</button>
                {!stable && budget < 120 && <button type="button" className="md-btn is-quiet" onClick={() => { setBudget(budget === 30 ? 60 : 120); setDay(0); setEditDay(0); setPaused(null); setScaled(null); setPlaying(true); }}>Try ${budget === 30 ? 60 : 120} a day</button>}
              </>
            )}
          </div>
        </div>
      )}

      {step === 4 && (!finished ? (
        <div className="md-stack"><h3>No results to compare yet</h3><p>The campaign changed, so it needs a new week of data.</p><button type="button" className="md-btn" onClick={() => go(won && phase ? 3 : 2)}>Run the campaign</button></div>
      ) : scaled === "steps" ? (
        <Done title="Budget moves to what works">
          <p>At the winning ad’s {money(bestCost)} a result, the same ${spend} would bring about {Math.round(spend / bestCost)} results instead of {results}. That is a sample figure, not a promise.</p>
        </Done>
      ) : (
        <div className="md-stack">
          <h3>{paused ? "What happens to the budget?" : "Which ad should stop?"}</h3>
          <ul className="pa-ab">
            {(["A", "B"] as const).map((k) => (
              <li key={k} className={cn(paused === k && "is-paused")}>
                <div><b>{k === "A" ? h.text : "Ready When You Open the Fridge"}</b><span>{money(spend / 2 / Math.max(1, perAd[k]))} a result, {perAd[k]} results</span></div>
                {paused === k ? <em>Paused</em> : !paused && <button type="button" className="md-btn is-quiet" onClick={() => { if (k === best) return setScaled("double"); setPaused(k); setScaled(null); note({ icon: "target", text: "Weaker ad paused" }); }}>Pause</button>}
              </li>
            ))}
          </ul>
          {!paused && scaled === "double" && <p role="status" className="pa-note">That one is cheaper per result. Pause the other.</p>}
          {paused && (
            <>
              <div className="md-row">
                <button type="button" className="md-btn" onClick={() => { setScaled("steps"); note({ icon: "trend", text: "Budget raised in small steps" }, { logo: "googleanalytics.svg", text: "Weekly report sent: spend, results and next test" }); }}>Raise it in small steps</button>
                <button type="button" className="md-btn is-quiet" onClick={() => setScaled("double")}>Double it today</button>
              </div>
              {scaled === "double" && <p role="status" className="pa-note">A sudden jump can send the campaign back into learning, and costs with it. Smaller steps are safer.</p>}
            </>
          )}
        </div>
      ))}
    </DemoFrame>
  );
}
