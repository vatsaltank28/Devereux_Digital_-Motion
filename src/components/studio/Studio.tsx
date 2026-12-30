"use client";

import { useEffect, useRef, useState, type ComponentType, type FormEvent } from "react";
import { businesses } from "@/data/studio/businesses";
import { businessOf, chosenChannels, emptyProfile, firstGap, problems, steps, type Profile, type StepId } from "@/data/studio/strategy";
import { BookCallLink } from "@/components/ui/BookCallLink";
import { DemoNote } from "@/components/ui/DemoNote";
import { Button } from "@/components/ui/Button";
import { ctaLabels } from "@/lib/site";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { studio, useStudio, type StudioState } from "./store";
import { AdPreview, Journey } from "./Campaign";
import { ExampleView } from "./Example";
import { NextView, PreviewView } from "./Plan";
import { BusinessStep, DetailsStep, headings, type StepProps } from "./steps";

export function Studio() {
  const s = useStudio();
  return s.started ? <Flow s={s} /> : <Intro s={s} />;
}

/* ── Introduction ── */

const sample = (business: string, tab: string, change: Partial<Profile>) => ({ tab, biz: businesses.find((b) => b.id === business)!, p: { ...emptyProfile, business, ...change } as Profile });
const SAMPLES = [
  sample("salon", "Salon", { name: "Fern & Co", offer: "Haircuts, colour and bridal styling", places: "Austin", goal: "bookings" }),
  sample("clothing", "Online shop", { name: "Loomhouse", offer: "Relaxed everyday clothing in organic cotton", goal: "sales", funding: "both" }),
  sample("saas", "Software", { name: "Taskline", offer: "Project management for small teams", goal: "subscriptions", answers: { freeTrial: "Yes" } }),
  sample("gaming", "Community", { name: "Night Shift", offer: "Friendly tournaments every Friday", goal: "community" }),
];

const PARTS = [
  { title: "Answer four questions", text: "Your business, your goal, your offer and your budget. The budget question can be skipped." },
  { title: "See where we would start", text: "Get the channels that fit, how they work together and a sample ad in your own words." },
  { title: "Walk through a campaign", text: "Tap through a sample campaign for your kind of business, the way a customer would." },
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
            <DemoNote className="mt-6" />
            <p className="stu-note mt-4">No ads are bought, and your answers stay in this browser tab.</p>
          </div>
          <div className="stu-show">
            <div className="stu-show-tabs" role="group" aria-label="Preview a business">
              {SAMPLES.map((x, n) => <button key={x.tab} type="button" aria-pressed={n === i} onClick={() => setI(n)}>{x.tab}</button>)}
            </div>
            <div className="stu-show-stage">
              <div key={i} className="stu-show-ad"><AdPreview p={p} biz={biz} priority={i === 0} /></div>
              <Journey biz={biz} picked={chosenChannels(p)} />
            </div>
          </div>
        </div>
      </section>
      <section id="how-it-works" aria-labelledby="how-title" className="section scroll-mt-[var(--header-h)] border-t border-line">
        <div className="wrap-wide">
          <h2 id="how-title" className="t-h2 max-w-[18ch]">Three parts, about two minutes.</h2>
          <ol className="stu-parts">{PARTS.map((x) => <li key={x.title}><h3 className="t-h4">{x.title}</h3><p className="t-body mt-2">{x.text}</p></li>)}</ol>
          <Button arrow className="mt-10 max-sm:w-full" onClick={start}>{resumed ? "Continue where you left off" : "Build My Marketing Experience"}</Button>
        </div>
      </section>
    </>
  );
}

/* ── Guided questions ── */

const VIEWS: Partial<Record<StepId, ComponentType<StepProps>>> = { business: BusinessStep, details: DetailsStep };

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
  const heading = step === "example" ? null : headings[step];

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

      <form ref={form} noValidate onSubmit={next} className="stu-body">
        <div key={step} className="stu-in">
          {heading && <h1 ref={title} tabIndex={-1} className="stu-title">{heading.title}</h1>}
          {heading?.text && <p className="stu-lead">{heading.text}</p>}
          {View && <div className="stu-fields"><View p={p} errors={errors} /></div>}
          {step === "preview" && biz && <PreviewView p={p} biz={biz} onExample={() => go("example")} />}
          {step === "example" && biz && <ExampleView p={p} biz={biz} titleRef={title} />}
          {step === "next" && biz && <NextView p={p} biz={biz} />}
        </div>
        <div className="stu-controls">
          {step === "preview" && <BookCallLink cta className="max-sm:w-full" location="studio-preview">{ctaLabels.call}</BookCallLink>}
          <Button variant="secondary" onClick={() => (index ? go(steps[index - 1]!.id) : toIntro(studio.leave))}>Back</Button>
          {step === "business" && <Button type="submit" arrow>Continue</Button>}
          {step === "details" && <Button type="submit" arrow>Show my preview</Button>}
          {step === "example" && <Button type="submit" arrow>What happens next</Button>}
        </div>
      </form>
    </div>
  );
}
