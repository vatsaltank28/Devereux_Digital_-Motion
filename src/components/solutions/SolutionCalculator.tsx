"use client";

import { useId, useState } from "react";
import type { SolutionSlug } from "@/data/aiSolutions";

/** Plain arithmetic on the visitor's own numbers. No assumed conversion rates or promised savings. */
interface Slider { label: string; min: number; max: number; step: number; start: number; unit?: "$" | "%" }
interface Config {
  title: string;
  sliders: Slider[];
  result: (v: number[]) => { label: string; value: string; share: number; note: string };
}

const WEEKS = 52 / 12;
const num = (n: number) => Math.round(n).toLocaleString("en-US");
const usd = (n: number) => `$${num(n)}`;
const plan = (m: number) => (m <= 100 ? "Starter" : m <= 300 ? "Growth" : m <= 1000 ? "Professional" : "a custom plan");

const CONFIG: Record<SolutionSlug, Config> = {
  "ai-voice-agents": {
    title: "Which plan fits your calls?",
    sliders: [
      { label: "Calls a week", min: 5, max: 150, step: 5, start: 25 },
      { label: "Minutes per call", min: 1, max: 8, step: 1, start: 2 },
    ],
    result: ([c = 0, m = 0]) => ({ label: "Minutes a month", value: num(c * m * WEEKS), share: (c * m * WEEKS) / 1000, note: `Closest fit: ${plan(c * m * WEEKS)}` }),
  },
  "ai-chat-whatsapp-agents": {
    title: "How long do replies take you?",
    sliders: [
      { label: "Messages a day", min: 5, max: 200, step: 5, start: 40 },
      { label: "Minutes per reply", min: 1, max: 10, step: 1, start: 3 },
    ],
    result: ([d = 0, m = 0]) => ({ label: "Hours a month on replies", value: num((d * m * 30) / 60), share: (d * m) / 480, note: "Based on 30 days a month" }),
  },
  "workflow-automation": {
    title: "What does busywork cost you?",
    sliders: [
      { label: "People doing it", min: 1, max: 20, step: 1, start: 3 },
      { label: "Hours each, per week", min: 1, max: 20, step: 1, start: 5 },
      { label: "Cost per hour", min: 10, max: 100, step: 5, start: 25, unit: "$" },
    ],
    result: ([p = 0, h = 0, c = 0]) => ({ label: "Monthly cost today", value: usd(p * h * c * WEEKS), share: (p * h * WEEKS) / 500, note: `${num(p * h * WEEKS)} hours a month` }),
  },
  "ai-lead-generation": {
    title: "What is a good meeting worth?",
    sliders: [
      { label: "Meetings a month", min: 1, max: 40, step: 1, start: 8 },
      { label: "Meetings you win", min: 5, max: 80, step: 5, start: 25, unit: "%" },
      { label: "Average deal", min: 250, max: 20000, step: 250, start: 3000, unit: "$" },
    ],
    result: ([m = 0, w = 0, d = 0]) => ({ label: "Monthly new business", value: usd((m * w * d) / 100), share: w / 100, note: `About ${((m * w) / 100).toFixed(1)} deals, using your own win rate` }),
  },
  "crm-pipeline-setup": {
    title: "How much slips through?",
    sliders: [
      { label: "Leads a month", min: 5, max: 300, step: 5, start: 60 },
      { label: "Never followed up", min: 5, max: 80, step: 5, start: 20, unit: "%" },
      { label: "Average deal", min: 250, max: 20000, step: 250, start: 1500, unit: "$" },
    ],
    result: ([l = 0, p = 0, d = 0]) => ({ label: "Enquiry value not followed up", value: usd((l * p * d) / 100), share: p / 100, note: `${num((l * p) / 100)} leads a month. Not all would buy.` }),
  },
  "custom-ai-tools": {
    title: "How long does paperwork take?",
    sliders: [
      { label: "Documents a week", min: 5, max: 300, step: 5, start: 50 },
      { label: "Minutes each", min: 1, max: 30, step: 1, start: 8 },
      { label: "Cost per hour", min: 10, max: 100, step: 5, start: 25, unit: "$" },
    ],
    result: ([d = 0, m = 0, c = 0]) => ({ label: "Monthly cost today", value: usd(((d * m) / 60) * c * WEEKS), share: (d * m * WEEKS) / 60 / 160, note: `${num(((d * m) / 60) * WEEKS)} hours a month` }),
  },
};

const R = 70;
const LEN = 2 * Math.PI * R;

export function SolutionCalculator({ slug }: { slug: SolutionSlug }) {
  const uid = useId();
  const c = CONFIG[slug];
  const [values, setValues] = useState(() => c.sliders.map((s) => s.start));
  const r = c.result(values);
  const fill = Math.min(1, Math.max(0.03, r.share));

  return (
    <div className="sc">
      <div>
        <h2 id="estimate-title" className="t-h3">{c.title}</h2>
        <div className="mt-6 grid gap-6">
          {c.sliders.map((s, i) => {
            const v = values[i]!;
            const text = s.unit === "$" ? usd(v) : s.unit === "%" ? `${v}%` : num(v);
            return (
              <div key={s.label}>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor={`${uid}-${i}`} className="font-semibold">{s.label}</label>
                  <span className="sc-val">{text}</span>
                </div>
                <input
                  id={`${uid}-${i}`} type="range" min={s.min} max={s.max} step={s.step} value={v} aria-valuetext={text}
                  onChange={(e) => setValues((cur) => cur.map((x, k) => (k === i ? Number(e.target.value) : x)))}
                  style={{ "--p": `${((v - s.min) / (s.max - s.min)) * 100}%` } as React.CSSProperties}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className="sc-out">
        <div className="sc-dial">
          <svg viewBox="0 0 160 160" aria-hidden="true">
            <circle cx="80" cy="80" r={R} />
            <circle cx="80" cy="80" r={R} strokeDasharray={LEN} strokeDashoffset={LEN * (1 - fill)} />
          </svg>
          <output htmlFor={c.sliders.map((_, i) => `${uid}-${i}`).join(" ")}>{r.value}</output>
        </div>
        <p className="font-display text-lg font-semibold">{r.label}</p>
        <p className="text-sm text-muted">{r.note}</p>
        <a href="#pricing" className="sc-link">See pricing <span aria-hidden="true">→</span></a>
      </div>
    </div>
  );
}
