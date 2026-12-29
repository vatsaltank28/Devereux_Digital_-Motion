"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { AiIcon } from "@/data/aiAutomation";
import { AiGlyph } from "@/components/services/ai/AiGlyph";
import { Logo } from "@/components/solutions/usePlayer";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

export interface Entry { icon?: AiIcon; logo?: string; text: string }
export interface DemoProps { onRestart: () => void }

/** Where the visitor is in the demo, how far they have been, and what the campaign has recorded so far. */
export function useJourney() {
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [log, setLog] = useState<Entry[]>([]);
  const go = useCallback((i: number) => {
    setStep(i);
    setReached((r) => Math.max(r, i));
  }, []);
  /** Each event is recorded once, so going back and repeating an action does not flood the list. */
  const note = useCallback((...entries: Entry[]) => {
    setLog((l) => [...l, ...entries.filter((e) => !l.some((x) => x.text === e.text))]);
  }, []);
  return { step, reached, log, go, note };
}

/** Runs something after a pause; cancelled if the demo is restarted or left. */
export function useLater() {
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const set = timers.current;
    return () => set.forEach(clearTimeout);
  }, []);
  return useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  }, []);
}

interface FrameProps extends DemoProps {
  title: string;
  brand: "nexora" | "aurelle" | "vortex" | "stratford" | "ads";
  steps: string[];
  journey: ReturnType<typeof useJourney>;
  /** Address or app name above the screen. */
  place: string;
  /** One line telling the visitor what to do now. */
  hint: string;
  /** Campaign panel content above the event list. */
  panel: ReactNode;
  children: ReactNode;
}

/** Restart rebuilds the whole demo, so the new Restart button takes the focus the old one had. */
let refocus = false;

/** The demo window: progress tabs, the customer's screen, and what the campaign does behind it. */
export function DemoFrame({ title, brand, steps, journey, place, hint, panel, children, onRestart }: FrameProps) {
  const { step, reached, log, go } = journey;
  const screen = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLOListElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const last = useRef(step);
  const restart = useRef<HTMLButtonElement>(null);
  const inside = useRef(false);

  // The button that was pressed disappears with its screen, so focus moves to the new one.
  useEffect(() => {
    if (last.current === step) return;
    last.current = step;
    // Keep the current tab in view on phones, where the row scrolls sideways.
    const row = tabs.current;
    const tab = row?.querySelector("[aria-current]");
    if (row && tab) row.scrollLeft += tab.getBoundingClientRect().left - row.getBoundingClientRect().left - 24;
    if (!screen.current) return;
    screen.current.scrollTop = 0;
    screen.current.focus({ preventScroll: true });
  }, [step]);
  // Once per run: first move, and reaching the last step. Only the demo's name is recorded.
  useEffect(() => {
    if (reached === 1) track("demo_start", { demo: brand });
    if (reached === steps.length - 1) track("demo_complete", { demo: brand });
  }, [reached, brand, steps.length]);
  // Same when a button inside the screen is removed or switched off by its own press: keyboard users stay in place.
  useEffect(() => {
    const at = document.activeElement;
    if (inside.current && (!at || at === document.body || at.matches(":disabled"))) screen.current?.focus({ preventScroll: true });
  });
  useEffect(() => {
    if (refocus) restart.current?.focus({ preventScroll: true });
    refocus = false;
  }, []);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [log]);

  return (
    <div className="sd md" role="group" aria-label={title}>
      <div className="md-top">
        <ol ref={tabs} className="md-steps">
          {steps.map((s, i) => (
            <li key={s}>
              <button type="button" disabled={i > reached} aria-current={i === step ? "step" : undefined} onClick={() => go(i)} className={cn("md-step", i <= reached && "is-done")}>
                {s}
              </button>
            </li>
          ))}
        </ol>
        <button ref={restart} type="button" onClick={() => { refocus = true; onRestart(); }} className="md-restart"><AiGlyph name="refresh" size={16} />Restart</button>
      </div>

      <div className="md-grid">
        <div className="md-window" data-brand={brand}>
          <div className="md-place"><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><span>{place}</span></div>
          <div ref={screen} tabIndex={-1} role="region" aria-label={`Customer screen: ${steps[step]}`} onFocus={() => { inside.current = true; }} onBlur={() => { inside.current = false; }} className="md-screen">
            <div key={step} className="md-in">{children}</div>
          </div>
        </div>

        <aside className="md-side" aria-label="Campaign view">
          <p className="md-hint" aria-live="polite"><AiGlyph name="spark" size={18} /><span>{hint}</span></p>
          {panel}
          <div className="md-events">
            <h3>What the campaign records</h3>
            <div role="log" aria-label="Campaign events" className="contents"><ol ref={list} aria-label="Campaign events" tabIndex={0}>
              {log.length === 0 && <li className="is-empty">Events appear here as you use the demo.</li>}
              {log.map((e) => (
                <li key={e.text}>{e.logo ? <Logo name={e.logo} size={16} /> : <AiGlyph name={e.icon ?? "check"} size={18} />}<span>{e.text}</span></li>
              ))}
            </ol></div>
          </div>
        </aside>
      </div>
      <p className="md-foot">Interactive demo with sample data. Nothing you type is sent or saved.</p>
    </div>
  );
}

/** Which audience or pipeline stage this person is in. */
export function Stages({ title, items, now }: { title: string; items: string[]; now: number }) {
  return (
    <div className="md-stages">
      <h3>{title}</h3>
      <ol>
        {items.map((s, i) => (
          <li key={s} className={cn(i < now && "is-past", i === now && "is-now")} aria-current={i === now ? "true" : undefined}>{s}</li>
        ))}
      </ol>
    </div>
  );
}

/** Row of choices where one is active. */
export function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T | null; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="md-label">{label}</p>
      <div className="md-choices">
        {options.map((o) => (
          <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)} className="md-choice">{o}</button>
        ))}
      </div>
    </div>
  );
}

export function Done({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="md-done">
      <span aria-hidden="true"><AiGlyph name="check" size={26} /></span>
      <h3>{title}</h3>
      <div>{children}</div>
    </div>
  );
}
