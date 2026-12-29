"use client";

import { useEffect, useRef, useState, type ComponentType, type FormEvent } from "react";
import { businesses } from "@/data/studio/businesses";
import { businessOf, closestDemo, emptyProfile, firstGap, problems, steps, type Profile, type StepId } from "@/data/studio/strategy";
import { Button } from "@/components/ui/Button";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { studio, useStudio, type StudioState } from "./store";
import { AdPreview, Journey } from "./Campaign";
import { CampaignView, PlanView } from "./Plan";
import { AudienceStep, BudgetStep, BusinessStep, ChannelsStep, GoalsStep, headings, OfferStep, PresenceStep, type StepProps } from "./steps";

export function Studio() {
  const s = useStudio();
  return s.started ? <Flow s={s} /> : <Intro s={s} />;
}

/* ── Introduction ── */

const sample = (business: string, tab: string, change: Partial<Profile>) => ({ tab, biz: businesses.find((b) => b.id === business)!, p: { ...emptyProfile, business, ...change } as Profile });
const SAMPLES = [
  sample("salon", "Salon", { name: "Fern & Co", offer: "Haircuts, colour and bridal styling", places: "Austin", goals: ["bookings"], primary: "bookings", channels: ["google", "organic", "leads", "email"] }),
  sample("clothing", "Online shop", { name: "Loomhouse", offer: "Relaxed everyday clothing in organic cotton", goals: ["sales"], primary: "sales", channels: ["meta", "content", "retargeting", "email"] }),
  sample("saas", "Software", { name: "Taskline", offer: "Project management for small teams", goals: ["subscriptions"], primary: "subscriptions", channels: ["google", "content", "cro", "email"], answers: { freeTrial: "Yes" } }),
  sample("gaming", "Community", { name: "Night Shift", offer: "Friendly tournaments every Friday", goals: ["community"], primary: "community", channels: ["tiktok", "content", "leads", "community"] }),
];

const PARTS = [
  { title: "Tell us about the business", text: "Tap through a few short questions. Anything you are unsure about can be skipped." },
  { title: "See a plan with reasons", text: "Get the channels that fit, why they fit, and the ones that can wait." },
  { title: "Step into a campaign", text: "Play the customer in a working campaign and see what happens behind each click." },
];

function Intro({ s }: { s: StudioState }) {
  const [i, setI] = useState(0);
  const { p, biz } = SAMPLES[i]!;
  const resumed = s.reached > 0;
  const start = () => {
    track("studio_start", { resumed });
    studio.start();
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  return (
    <>
      <section aria-labelledby="studio-title" className="stu-hero">
        <div className="home-hero-grid" aria-hidden="true" />
        <div className="wrap-wide stu-hero-grid">
          <div>
            <h1 id="studio-title" tabIndex={-1} className="t-h1 outline-none">Your business. Your marketing. Your strategy.</h1>
            <p className="hero-rise t-lead mt-6">Explore how marketing could work for your business through an interactive experience designed around your goals.</p>
            <div className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row">
              <Button arrow onClick={start}>{resumed ? "Continue My Marketing Experience" : "Build My Marketing Experience"}</Button>
              <a href="#how-it-works" className="btn btn-secondary">Explore How It Works</a>
            </div>
            <p className="stu-note mt-5">A simulation for learning. No ads are bought, and your answers stay in this browser tab.</p>
          </div>
          <div className="stu-show">
            <div className="stu-show-tabs" role="group" aria-label="Preview a business">
              {SAMPLES.map((x, n) => <button key={x.tab} type="button" aria-pressed={n === i} onClick={() => setI(n)}>{x.tab}</button>)}
            </div>
            <div className="stu-show-stage">
              <div key={i} className="stu-show-ad"><AdPreview p={p} biz={biz} /></div>
              <Journey p={p} biz={biz} />
            </div>
          </div>
        </div>
      </section>
      <section id="how-it-works" aria-labelledby="how-title" className="section scroll-mt-[var(--header-h)] border-t border-line">
        <div className="wrap-wide">
          <h2 id="how-title" className="t-h2 max-w-[18ch]">Three parts, a few minutes.</h2>
          <ol className="stu-parts">{PARTS.map((x) => <li key={x.title}><h3 className="t-h4">{x.title}</h3><p className="t-body mt-2">{x.text}</p></li>)}</ol>
          <Button arrow className="mt-10 max-sm:w-full" onClick={start}>{resumed ? "Continue where you left off" : "Build My Marketing Experience"}</Button>
        </div>
      </section>
    </>
  );
}

/* ── Guided questions ── */

const VIEWS: Partial<Record<StepId, ComponentType<StepProps>>> = { business: BusinessStep, goals: GoalsStep, offer: OfferStep, audience: AudienceStep, presence: PresenceStep, budget: BudgetStep, channels: ChannelsStep };

/** Whether an optional step has been answered at all: decides between "Skip for now" and "Continue". */
const touched = (step: StepId, p: Profile) =>
  step === "audience" ? Boolean(p.audience.trim() || p.reach || p.places.trim()) : step === "presence" ? Boolean(p.website || p.platforms.length || p.ads) : step === "budget" ? p.budget !== null || p.assets.length > 0 : true;

function Flow({ s }: { s: StudioState }) {
  const { step, profile: p } = s;
  const index = steps.findIndex((x) => x.id === step);
  const biz = businessOf(p);
  const [tried, setTried] = useState<StepId | null>(null);
  const [asking, setAsking] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const restart = useRef<HTMLButtonElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const tabs = useRef<HTMLOListElement>(null);
  const last = useRef<StepId | null>(null);
  const errors = tried === step ? problems(step, p) : {};

  // A new step starts at its heading, for sight, keyboard and screen readers alike.
  useEffect(() => {
    if (last.current === step) return;
    last.current = step;
    title.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
    const row = tabs.current;
    const tab = row?.querySelector("[aria-current]");
    if (row && tab) row.scrollLeft += tab.getBoundingClientRect().left - row.getBoundingClientRect().left - 24;
  }, [step]);

  const go = (to: StepId) => {
    const at = firstGap(p, to);
    // An earlier answer is missing: open that step and show what it needs.
    setTried(at === to ? null : at);
    setAsking(false);
    track("studio_step", { step: at });
    studio.go(at);
  };
  const next = (e?: FormEvent) => {
    e?.preventDefault();
    if (Object.keys(problems(step, p)).length) {
      setTried(step);
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]')?.focus());
      return;
    }
    go(steps[index + 1]!.id);
  };

  // The pressed button disappears in both cases, so focus is placed by hand.
  const keep = () => {
    setAsking(false);
    requestAnimationFrame(() => restart.current?.focus());
  };
  const toIntro = (leave: () => void) => {
    leave();
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => document.getElementById("studio-title")?.focus({ preventScroll: true }));
  };

  const View = VIEWS[step];
  const demo = biz && closestDemo(biz.model);
  const heading =
    step === "plan" ? { title: "Here is your plan.", text: "Check it, change anything, then see a campaign running." }
    : step === "campaign" ? { title: "Now play the customer.", text: demo ? `This is a working sample campaign for ${demo.name}, ${demo.what}. It is the closest match to how your customers buy.` : "" }
    : headings[step]!;
  const planned = s.reached >= steps.findIndex((x) => x.id === "plan") && index < steps.findIndex((x) => x.id === "channels");

  return (
    <div className="stu wrap-wide">
      <div className="stu-top">
        <p className="stu-count" aria-hidden="true">Step {index + 1} of {steps.length}</p>
        <ol ref={tabs} className="stu-progress" aria-label="Progress">
          {steps.map((x, i) => (
            <li key={x.id} className={cn(i <= index && "is-done")}>
              <button type="button" disabled={i > s.reached} aria-current={i === index ? "step" : undefined} onClick={() => go(x.id)}>{x.label}</button>
            </li>
          ))}
        </ol>
        {asking ? (
          <div className="stu-restart" role="group" aria-label="Clear all answers?" onKeyDown={(e) => e.key === "Escape" && keep()}>
            <span>Clear all answers?</span>
            <button type="button" className="stu-text" autoFocus onClick={() => toIntro(studio.restart)}>Yes, clear</button>
            <button type="button" className="stu-text" onClick={keep}>Keep them</button>
          </div>
        ) : (
          <div className="stu-restart"><button ref={restart} type="button" className="stu-text" onClick={() => setAsking(true)}>Restart</button></div>
        )}
      </div>

      <form ref={form} noValidate onSubmit={next} className={cn("stu-body", View && biz && "has-side")}>
        <div className="stu-main">
          <div key={step} className="stu-in">
            <h1 ref={title} tabIndex={-1} className="stu-title">{heading.title}</h1>
            <p className="stu-lead">{heading.text}</p>
            <div className={cn("stu-fields", !View && "is-wide")}>
              {View && <View p={p} errors={errors} />}
              {step === "plan" && biz && <PlanView p={p} biz={biz} edit={go} />}
              {step === "campaign" && biz && <CampaignView p={p} biz={biz} />}
            </div>
          </div>
          <div className="stu-controls">
            <Button variant="secondary" onClick={() => (index ? go(steps[index - 1]!.id) : toIntro(studio.leave))}>Back</Button>
            {step === "plan" ? <Button type="submit" arrow>Experience My Marketing Campaign</Button>
              : step !== "campaign" && <Button type="submit" arrow>{touched(step, p) ? "Continue" : "Skip for now"}</Button>}
            {planned && <button type="button" className="stu-text" onClick={() => go("plan")}>Return to my plan</button>}
          </div>
        </div>
        {View && biz && (
          <aside className="stu-side" aria-label="Your campaign so far">
            <h2 className="stu-sub">Your campaign so far</h2>
            <AdPreview p={p} biz={biz} />
            <Journey p={p} biz={biz} />
          </aside>
        )}
      </form>
    </div>
  );
}
