"use client";

import { useId, useState, type ReactNode } from "react";
import { assetOptions, budgetLabel, businesses, currencies, customModels, groups, NO_PLATFORM, objectives, platforms, type BudgetTier, type Currency, type GroupId, type ObjectiveId, type Question } from "@/data/studio/businesses";
import { advise, businessOf, channels, chosenChannels, switchBusiness, websiteOf, type ChannelId, type Profile } from "@/data/studio/strategy";
import { pricing } from "@/data/pricing";
import { Logo } from "@/components/solutions/usePlayer";
import { AlertIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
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

/* ── 1. Business ── */
export function BusinessStep({ p, errors }: StepProps) {
  const [group, setGroup] = useState<GroupId>(() => (p.business === "custom" ? "other" : businesses.find((b) => b.id === p.business)?.group ?? "local"));
  const id = useId();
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
          <Pick label="How do people buy from you?" options={customModels.map((m) => ({ value: m.model, label: m.label }))} value={p.customModel} onChange={(v) => set({ customModel: v as Profile["customModel"], channels: null })} error={errors.customModel} />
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
    </>
  );
}

/* ── 2. Goals ── */
export function GoalsStep({ p, errors }: StepProps) {
  const pick = (v: string) =>
    set((x) => {
      const goals = toggle(x.goals, v as ObjectiveId);
      return { ...x, goals, primary: x.primary && goals.includes(x.primary) ? x.primary : (goals[0] ?? "") };
    });
  return (
    <>
      <Pick label="Choose everything that applies" options={objectives.map((o) => ({ value: o.id, label: o.label }))} value={p.goals} onChange={pick} multi error={errors.goals} />
      {p.goals.length > 1 && (
        <div className="stu-in">
          <Pick label="Which one matters most?" hint="Your plan is built around this goal." options={objectives.filter((o) => p.goals.includes(o.id)).map((o) => ({ value: o.id, label: o.label }))} value={p.primary} onChange={(v) => set({ primary: v as ObjectiveId })} error={errors.primary} />
        </div>
      )}
    </>
  );
}

/* ── 3. Offer, plus the questions that belong to this kind of business ── */
function TypeQuestion({ q, p, error }: { q: Question; p: Profile; error?: string }) {
  const value = p.answers[q.id] ?? (q.type === "many" ? [] : "");
  const save = (v: string | string[]) => set((x) => ({ ...x, answers: { ...x.answers, [q.id]: v } }));
  if (q.type === "text" || q.type === "number") return <Field label={q.label} hint="Optional" value={value as string} onChange={save} placeholder={q.placeholder} numeric={q.type === "number"} max={q.type === "number" ? 12 : 120} error={error} />;
  return <Pick label={q.label} hint="Optional" options={q.options!} value={value} multi={q.type === "many"} onChange={(v) => save(q.type === "many" ? toggle(value as string[], v) : v)} />;
}

export function OfferStep({ p, errors }: StepProps) {
  const biz = businessOf(p);
  return (
    <>
      <Field label="What is your business called?" hint="Optional" value={p.name} onChange={(name) => set({ name })} max={50} placeholder="Business name" />
      <Field label="What do you sell or offer?" value={p.offer} onChange={(offer) => set({ offer })} error={errors.offer} max={90} placeholder={biz ? `For example ${biz.offer.charAt(0).toLowerCase()}${biz.offer.slice(1)}` : undefined} />
      {biz?.questions.map((q) => <TypeQuestion key={q.id} q={q} p={p} error={errors[q.id]} />)}
    </>
  );
}

/* ── 4. Audience ── */
export function AudienceStep({ p }: StepProps) {
  const biz = businessOf(p);
  return (
    <>
      <div className="stu-q">
        <Field label="Who are your ideal customers?" value={p.audience} onChange={(audience) => set({ audience })} placeholder="Describe them in your own words" />
        <div className="stu-suggest" role="group" aria-label="Suggestions">
          {biz?.audiences.map((a) => <button key={a} type="button" onClick={() => set({ audience: a })}>{a}</button>)}
        </div>
      </div>
      <Pick label="Where do you operate?" options={["Local area", "Whole country", "Several countries"]} value={p.reach} onChange={(v) => set({ reach: v as Profile["reach"] })} />
      <Field label="Which cities or countries do you want to reach?" value={p.places} onChange={(places) => set({ places })} placeholder={p.reach === "Several countries" ? "For example Canada and Ireland" : "For example Austin"} max={60} />
    </>
  );
}

/* ── 5. Online today ── */
export function PresenceStep({ p }: StepProps) {
  const pickPlatform = (v: string) => set((x) => ({ ...x, platforms: v === NO_PLATFORM ? (x.platforms.includes(v) ? [] : [v]) : toggle(x.platforms.filter((y) => y !== NO_PLATFORM), v) }));
  return (
    <>
      {typeof p.answers.hasStore !== "string" && <Pick label="Do you already have a website?" options={["Yes", "Being built", "No"]} value={p.website} onChange={(v) => set({ website: v as Profile["website"] })} />}
      <Pick label="Which social platforms do you use?" options={[...platforms, NO_PLATFORM]} value={p.platforms} onChange={pickPlatform} multi />
      <Pick label="Are you already running advertisements?" options={["Yes", "Before, not now", "No"]} value={p.ads} onChange={(v) => set({ ads: v as Profile["ads"] })} />
    </>
  );
}

/* ── 6. Budget ── */
const TIERS: BudgetTier[] = [0, 1, 2, 3, 4, 5, -1];
const from = (slug: string) => `$${pricing[slug]!.monthly[0]!.price}`;

export function BudgetStep({ p }: StepProps) {
  const id = useId();
  const site = websiteOf(p);
  const costs = [
    { name: "Advertising spend", text: "What you choose above. You pay it straight to platforms such as Google or Meta." },
    { name: "Management", text: `Our fee for running the work, always separate from ad spend. From ${from("paid-advertising")} a month for ads and ${from("digital-marketing")} a month for organic marketing.` },
    { name: "Creative", text: `Photos, videos and designs. Short videos start at $${pricing["video-content"]!.starting.price} each.` },
    { name: "Website and landing pages", text: `One off project work. A landing page starts at $${pricing["web-design-development"]!.starting.price}.` },
  ];
  return (
    <>
      <div className="stu-q">
        <label htmlFor={id} className="field-label">Currency</label>
        <select id={id} className="field-input stu-select" value={p.currency} onChange={(e) => set({ currency: e.target.value as Currency })}>
          {Object.keys(currencies).map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <Pick label="Roughly how much could you spend on ads each month?" options={TIERS.map((t) => ({ value: String(t), label: budgetLabel(t, p.currency) }))} value={p.budget === null ? "" : String(p.budget)} onChange={(v) => set({ budget: Number(v) as BudgetTier })} />
      <div className="stu-costs">
        <h3>What a marketing budget covers</h3>
        <dl>{costs.map((c) => <div key={c.name}><dt>{c.name}</dt><dd>{c.text}</dd></div>)}</dl>
        <p>Our starting prices are in USD. Your quote depends on scope.</p>
      </div>
      <Pick label="What do you already have?" options={assetOptions.map((a) => ({ value: a.id, label: a.label }))} value={p.assets} onChange={(v) => set((x) => ({ ...x, assets: toggle(x.assets, v as (typeof assetOptions)[number]["id"]) }))} multi />
      {(site || p.platforms.length > 0) && (
        <p className="stu-note">Already noted: {[site && `website, ${site.toLowerCase()}`, p.platforms.length > 0 && `social accounts, ${p.platforms.join(", ").replace(NO_PLATFORM, "none yet")}`].filter(Boolean).join("; ")}.</p>
      )}
    </>
  );
}

/* ── 7. Channels ── */
export function ChannelsStep({ p, errors }: StepProps) {
  const advice = advise(p);
  const chosen = chosenChannels(p);
  const [open, setOpen] = useState<ChannelId | null>(null);
  const row = (a: (typeof advice)[number]) => {
    const c = channels[a.id];
    const on = chosen.includes(a.id);
    const shown = open === a.id;
    return (
      <li key={a.id} className={cn("stu-ch", on && "is-on")}>
        <label className="stu-ch-main">
          <input type="checkbox" checked={on} onChange={() => set({ channels: toggle(chosen, a.id) })} aria-invalid={errors.channels ? true : undefined} />
          <span className="stu-ch-name">{c.logo && <Logo name={c.logo} size={18} />}<b>{c.name}</b></span>
          <span className="stu-ch-why">{a.why}</span>
        </label>
        <button type="button" className="stu-ch-more" aria-expanded={shown} aria-controls={`ch-${a.id}`} onClick={() => setOpen(shown ? null : a.id)}>
          {shown ? "Hide details" : "How it works"}<span className="sr-only">: {c.name}</span>
        </button>
        <div id={`ch-${a.id}`} className={cn("faq-panel", shown && "is-open")} inert={!shown}>
          <div className="overflow-hidden">
            <dl className="stu-ch-info">
              <div><dt>What it is</dt><dd>{c.what}</dd></div>
              <div><dt>What it costs</dt><dd>{c.cost}</dd></div>
              <div><dt>First move</dt><dd>{c.first}</dd></div>
            </dl>
          </div>
        </div>
      </li>
    );
  };
  return (
    <>
      <Err id="ch-e" message={errors.channels} />
      <section aria-labelledby="ch-now">
        <h3 id="ch-now" className="stu-sub">Start here</h3>
        <ul className="stu-chs">{advice.filter((a) => a.recommended).map(row)}</ul>
      </section>
      <section aria-labelledby="ch-later">
        <h3 id="ch-later" className="stu-sub">These can wait</h3>
        <ul className="stu-chs">{advice.filter((a) => !a.recommended).map(row)}</ul>
      </section>
      {p.channels && <button type="button" className="stu-text" onClick={() => set({ channels: null })}>Go back to the suggested channels</button>}
    </>
  );
}

export const headings: Record<string, { title: string; text: ReactNode }> = {
  business: { title: "What kind of business is it?", text: "Pick the closest match. You can change it later." },
  goals: { title: "What would you like marketing to accomplish?", text: "Choose as many as you like, then the one that matters most." },
  offer: { title: "Tell us what you offer.", text: "Watch your sample ad change as you type." },
  audience: { title: "Who should see it?", text: "A clear audience makes every channel cheaper to run. Skip anything you are not sure about." },
  presence: { title: "Where are you online today?", text: "This decides what to build on and what to set up first." },
  budget: { title: "What can you spend on ads?", text: "A rough range is enough. No ad spend is a fine answer too." },
  channels: { title: "Where should you show up?", text: "These fit your answers. Add or remove any of them." },
};
