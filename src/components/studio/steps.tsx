"use client";

import { useId, useState } from "react";
import { businesses, customModels, fundings, goalsFor, groups, objectives, type Funding, type GroupId, type ObjectiveId, type Question } from "@/data/studio/businesses";
import { businessOf, switchBusiness, type Profile } from "@/data/studio/strategy";
import { AlertIcon } from "@/components/ui/Icons";
import { studio } from "./store";
import { StudioGlyph } from "./StudioGlyph";

export interface StepProps { p: Profile; errors: Record<string, string> }
const set = studio.set;

export function Err({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} role="alert" className="field-error field-error-in"><AlertIcon size={16} className="mt-0.5 shrink-0" /><span>{message}</span></p> : null;
}

/** One question with a set of answers to tap. Native radios and checkboxes, so keyboard and screen readers work as usual. */
function Pick({ label, hint, options, value, onChange, multi, error }: { label: string; hint?: string; options: readonly (string | { value: string; label: string })[]; value: string | string[]; onChange: (v: string) => void; multi?: boolean; error?: string }) {
  const id = useId();
  const picked = [value].flat();
  return (
    <fieldset className="stu-q" aria-describedby={error ? `${id}-e` : undefined}>
      <legend className="field-label">{label}{hint && <span className="stu-hint">{hint}</span>}</legend>
      <div className="chip-group">
        {options.map((o) => {
          const { value: v, label: l } = typeof o === "string" ? { value: o, label: o } : o;
          return (
            <label key={v} className="chip">
              <input type={multi ? "checkbox" : "radio"} name={id} value={v} checked={picked.includes(v)} onChange={() => onChange(v)} aria-invalid={error ? true : undefined} />
              <span>{l}</span>
            </label>
          );
        })}
      </div>
      <Err id={`${id}-e`} message={error} />
    </fieldset>
  );
}

function Field({ label, hint, value, onChange, error, placeholder, max = 120, numeric }: { label: string; hint?: string; value: string; onChange: (v: string) => void; error?: string; placeholder?: string; max?: number; numeric?: boolean }) {
  const id = useId();
  return (
    <div className="stu-q">
      <label htmlFor={id} className="field-label">{label}{hint && <span className="stu-hint">{hint}</span>}</label>
      <input id={id} type="text" inputMode={numeric ? "decimal" : undefined} className="field-input" value={value} maxLength={max} placeholder={placeholder} autoComplete="off" aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined} onChange={(e) => onChange(e.target.value)} />
      <Err id={`${id}-e`} message={error} />
    </div>
  );
}

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

/* ── 1. Business and goal ── */
export function BusinessStep({ p, errors }: StepProps) {
  const [group, setGroup] = useState<GroupId>(() => (p.business === "custom" ? "other" : businesses.find((b) => b.id === p.business)?.group ?? "local"));
  const id = useId();
  const biz = businessOf(p);
  return (
    <>
      <div className="stu-groups" role="group" aria-label="Business category">
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={group === g.id}
            onClick={() => {
              setGroup(g.id);
              if (g.id === "other") set((x) => switchBusiness(x, "custom"));
            }}
          >
            {g.label}
          </button>
        ))}
      </div>
      {group === "other" ? (
        <div key="other" className="stu-in stu-fields">
          <Field label="Describe your business" value={p.customText} onChange={(v) => set({ customText: v })} error={errors.customText} placeholder="For example a mobile dog grooming van" />
          <Pick label="How do people buy from you?" options={customModels.map((m) => ({ value: m.model, label: m.label }))} value={p.customModel} onChange={(v) => set((x) => switchBusiness(x, "custom", v as Profile["customModel"]))} error={errors.customModel} />
        </div>
      ) : (
        <fieldset key={group} className="stu-in" aria-describedby={errors.business ? `${id}-e` : undefined}>
          <legend className="sr-only">Business type</legend>
          <div className="stu-cards">
            {businesses.filter((b) => b.group === group).map((b) => (
              <label key={b.id} className="stu-card">
                <input type="radio" name={id} value={b.id} checked={p.business === b.id} onChange={() => set((x) => switchBusiness(x, b.id))} data-invalid={errors.business ? true : undefined} />
                <span className="stu-card-icon"><StudioGlyph name={b.id} size={26} /></span>
                <span><b>{b.label}</b><small>{b.desc}</small></span>
              </label>
            ))}
          </div>
          <Err id={`${id}-e`} message={errors.business} />
        </fieldset>
      )}
      {biz && <Pick label="What matters most right now?" options={objectives.filter((o) => goalsFor[biz.model].includes(o.id)).sort((a, z) => goalsFor[biz.model].indexOf(a.id) - goalsFor[biz.model].indexOf(z.id)).map((o) => ({ value: o.id, label: o.label }))} value={p.goal} onChange={(v) => set({ goal: v as ObjectiveId })} error={errors.goal} />}
    </>
  );
}

/* ── 2. Offer and budget. Everything else is optional and folded away. ── */
function TypeQuestion({ q, p, error }: { q: Question; p: Profile; error?: string }) {
  const value = p.answers[q.id] ?? (q.type === "many" ? [] : "");
  const save = (v: string | string[]) => set((x) => ({ ...x, answers: { ...x.answers, [q.id]: v } }));
  if (q.type === "text" || q.type === "number") return <Field label={q.label} value={value as string} onChange={save} placeholder={q.placeholder} numeric={q.type === "number"} max={q.type === "number" ? 12 : 120} error={error} />;
  return <Pick label={q.label} options={q.options!} value={value} multi={q.type === "many"} onChange={(v) => save(q.type === "many" ? toggle(value as string[], v) : v)} />;
}

export function DetailsStep({ p, errors }: StepProps) {
  const biz = businessOf(p);
  const hidden = biz?.questions.some((q) => errors[q.id]);
  return (
    <>
      <Field label="What do you sell or offer?" value={p.offer} onChange={(offer) => set({ offer })} error={errors.offer} max={90} placeholder={biz ? `For example ${biz.offer.charAt(0).toLowerCase()}${biz.offer.slice(1)}` : undefined} />
      <Pick label="Do you have a marketing budget?" hint="Optional" options={fundings.map((x) => ({ value: x.id, label: x.label }))} value={p.funding} onChange={(v) => set({ funding: v as Funding })} />
      <details className="stu-more" open={hidden || undefined}>
        <summary>Add more detail (optional)</summary>
        <div className="stu-fields">
          <Field label="What is your business called?" value={p.name} onChange={(name) => set({ name })} max={40} placeholder="Business name" />
          <div className="stu-q">
            <Field label="Who are your ideal customers?" value={p.audience} onChange={(audience) => set({ audience })} placeholder="Describe them in your own words" max={80} />
            <div className="stu-suggest" role="group" aria-label="Suggestions">
              {biz?.audiences.map((a) => <button key={a} type="button" onClick={() => set({ audience: a })}>{a}</button>)}
            </div>
          </div>
          <Field label="Where are they?" value={p.places} onChange={(places) => set({ places })} placeholder="A city, a country or online" max={60} />
          {typeof p.answers.hasStore !== "string" && !biz?.questions.some((q) => q.id === "hasStore") && <Pick label="Do you already have a website?" options={["Yes", "Being built", "No"]} value={p.website} onChange={(v) => set({ website: v as Profile["website"] })} />}
          {biz?.questions.map((q) => <TypeQuestion key={q.id} q={q} p={p} error={errors[q.id]} />)}
        </div>
      </details>
    </>
  );
}

export const headings = {
  business: { title: "What kind of business is it?", text: "Four quick questions. Pick the closest match and your preview is built around it." },
  details: { title: "What do you offer?", text: "A few words are enough. They appear in your sample ad." },
  preview: { title: "Here is where we would start.", text: "" },
  next: { title: "You have the direction. We can take it from here.", text: "" },
};
