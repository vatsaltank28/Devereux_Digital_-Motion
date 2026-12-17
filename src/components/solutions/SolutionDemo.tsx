"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { AiIcon } from "@/data/aiAutomation";
import type { SolutionSlug } from "@/data/aiSolutions";
import { AiGlyph } from "@/components/services/ai/AiGlyph";
import { cn } from "@/lib/cn";
import { Logo, PlayerBar, Pop, usePlayer } from "./usePlayer";

/** Interactive, scripted illustrations for each solution page. Names and figures are made up. */

function Shell({ title, options, active, onPick, children }: { title: string; options: { label: string; logo?: string }[]; active: number; onPick: (i: number) => void; children: ReactNode }) {
  return (
    <div className="sd" role="group" aria-label={title}>
      <div className="flex items-center justify-between gap-3">
        <p className="font-display font-semibold">{title}</p>
        <span className="ai-tag">Demo</span>
      </div>
      <div className="sd-opts">
        {options.map((o, i) => (
          <button key={o.label} type="button" aria-pressed={i === active} onClick={() => onPick(i)} className="sd-opt">
            {o.logo && <Logo name={o.logo} size={16} />}
            {o.label}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}

/** Holds the chosen scenario and restarts the scene whenever it changes. */
function Scenarios<S extends { label: string; logo?: string }>({ title, items, render }: { title: string; items: S[]; render: (item: S) => ReactNode }) {
  const [i, setI] = useState(0);
  return (
    <Shell title={title} options={items} active={i} onPick={setI}>
      <div key={i}>{render(items[i]!)}</div>
    </Shell>
  );
}

/* ── Voice ─────────────────────────────────────────────── */
interface Call { label: string; time: string; from: string; turns: [who: "caller" | "agent", text: string][]; results: { icon: AiIcon; text: string }[] }
const CALLS: Call[] = [
  {
    label: "2am emergency", time: "2:04 am", from: "New caller",
    turns: [["caller", "My boiler has stopped working."], ["agent", "Sorry to hear that. I’m the virtual assistant. Is anyone at risk?"], ["caller", "No, just very cold."], ["agent", "I can book an engineer for 8 am. Does that work?"]],
    results: [{ icon: "calendar", text: "8:00 am booked" }, { icon: "mail", text: "Text sent" }, { icon: "database", text: "CRM updated" }],
  },
  {
    label: "New patient", time: "12:40 pm", from: "Lunch rush",
    turns: [["caller", "Do you take new patients?"], ["agent", "We do. Would you like a check up?"], ["caller", "Yes, Thursday if possible."], ["agent", "Thursday at 3 pm is free. I’ve held it for you."]],
    results: [{ icon: "calendar", text: "Thu 3:00 pm" }, { icon: "content", text: "Form sent" }, { icon: "database", text: "Patient saved" }],
  },
  {
    label: "Needs a person", time: "4:15 pm", from: "Existing client",
    turns: [["caller", "I have a question about my contract."], ["agent", "Let me get the right person for that."], ["agent", "Connecting you to Maya with a summary."]],
    results: [{ icon: "support", text: "Passed to Maya" }, { icon: "content", text: "Summary shared" }, { icon: "check", text: "No repeating" }],
  },
];
function VoiceScene({ call }: { call: Call }) {
  const labels = [...call.turns.map(([w]) => (w === "caller" ? "Caller speaks" : "Agent replies")), "Call wrapped up"];
  const { watch, ...p } = usePlayer(labels.length, 2300);
  const done = p.step >= call.turns.length;
  const who = done ? null : call.turns[p.step]![0];
  return (
    <div ref={watch}>
      <div className="sd-stage">
        <div className="sd-call">
          <span className="sd-ring"><AiGlyph name="phone" size={18} /></span>
          <span><b>{call.from}</b><small>{call.time}</small></span>
          <span className={cn("sd-wave", who === "agent" && "is-agent", (done || !p.playing) && "is-still")} aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ animationDelay: `${(i * 137) % 900}ms` }} />)}
          </span>
        </div>
        <div className="sd-thread">
          {call.turns.map(([w, t], i) => <Pop key={t} on={p.step >= i} className={cn("ig-msg", w === "agent" && "is-ai")}>{t}</Pop>)}
        </div>
        <div className="sd-results">
          {call.results.map((r) => <Pop key={r.text} on={done} className="sd-result"><AiGlyph name={r.icon} size={18} />{r.text}</Pop>)}
        </div>
      </div>
      <PlayerBar labels={labels} step={p.step} playing={p.playing} onToggle={p.toggle} onGo={p.go} name="sample call" />
    </div>
  );
}

/* ── Chat ──────────────────────────────────────────────── */
const CHANNELS = [
  { label: "Website" },
  { label: "WhatsApp", logo: "whatsapp.svg" },
  { label: "Instagram", logo: "instagram.svg" },
  { label: "Messenger", logo: "messenger.svg" },
];
const QUESTIONS: { q: string; a: string; tag: string }[] = [
  { q: "How much is a haircut?", a: "Cuts start at $35. Want me to find you a time?", tag: "Price answered" },
  { q: "Can I book for Friday?", a: "Friday at 11:30 is free. What name should I use?", tag: "Booking started" },
  { q: "I’d like to speak to someone", a: "Of course. Maya will join this chat and can see our messages.", tag: "Passed to a person" },
];
function ChatScene() {
  const [log, setLog] = useState<{ me: boolean; text: string }[]>([{ me: false, text: "Hi! I’m the assistant. How can I help?" }]);
  const [tag, setTag] = useState("");
  const [typing, setTyping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [log, typing]);

  const ask = (i: number) => {
    const { q, a, tag: t } = QUESTIONS[i]!;
    setLog((l) => [...l, { me: true, text: q }]);
    setTag("");
    setTyping(true);
    timer.current = setTimeout(() => {
      setLog((l) => [...l, { me: false, text: a }]);
      setTyping(false);
      setTag(t);
    }, 900);
  };
  return (
    <>
      <div className="sd-stage">
        <div ref={box} className="sd-thread sd-chat" role="log" aria-label="Demo conversation" tabIndex={0}>
          {log.map((m, i) => <p key={i} className={cn("ig-msg", m.me ? "is-right" : "is-ai")}>{m.text}</p>)}
          {typing && <p className="ig-msg is-ai sd-typing" aria-label="Assistant is typing"><i /><i /><i /></p>}
        </div>
        <Pop on={Boolean(tag)} className="sd-result"><AiGlyph name="check" size={18} />{tag || "Waiting"} · saved to your CRM</Pop>
      </div>
      <p className="sd-hint">Tap a question</p>
      <div className="sd-asks">
        {QUESTIONS.map((x, i) => <button key={x.q} type="button" disabled={typing} onClick={() => ask(i)} className="sd-ask">{x.q}</button>)}
      </div>
    </>
  );
}

/* ── Workflow ──────────────────────────────────────────── */
interface Flow { label: string; nodes: { logo?: string; icon?: AiIcon; text: string }[] }
const FLOWS: Flow[] = [
  { label: "New lead", nodes: [{ logo: "meta.svg", text: "Lead form filled in" }, { icon: "spark", text: "AI scores the lead" }, { logo: "hubspot.svg", text: "Added to the CRM" }, { logo: "gmail.svg", text: "Personal reply sent" }, { logo: "slack.svg", text: "Sales team alerted" }] },
  { label: "Job finished", nodes: [{ icon: "check", text: "Job marked complete" }, { logo: "quickbooks.svg", text: "Invoice created" }, { logo: "gmail.svg", text: "Sent to the client" }, { logo: "stripe.svg", text: "Payment received" }, { logo: "googlesheets.svg", text: "Records updated" }] },
  { label: "New client", nodes: [{ icon: "content", text: "Contract signed" }, { logo: "googledrive.svg", text: "Folder created" }, { logo: "gmail.svg", text: "Welcome email sent" }, { logo: "googlecalendar.svg", text: "Kick off booked" }, { logo: "slack.svg", text: "Team channel opened" }] },
];
function FlowScene({ flow }: { flow: Flow }) {
  const labels = flow.nodes.map((n) => n.text);
  const { watch, ...p } = usePlayer(labels.length, 1500);
  return (
    <div ref={watch}>
      <ol className="sd-stage sd-flow">
        {flow.nodes.map((n, i) => (
          <li key={n.text} className={cn(i <= p.step && "is-done", i === p.step && "is-now")}>
            <span className="sd-node">{n.logo ? <Logo name={n.logo} size={20} /> : <AiGlyph name={n.icon!} size={20} />}</span>
            <span>{n.text}</span>
            <i aria-hidden="true">✓</i>
          </li>
        ))}
      </ol>
      <PlayerBar labels={labels} step={p.step} playing={p.playing} onToggle={p.toggle} onGo={p.go} name="sample workflow" />
    </div>
  );
}

/* ── Lead generation ───────────────────────────────────── */
interface Lead { label: string; initials: string; name: string; role: string; facts: string[]; email: string; reply: string }
const LEADS: Lead[] = [
  { label: "Dental clinics", initials: "RP", name: "R. Patel", role: "Practice owner", facts: ["3 locations", "Hiring reception", "No online booking"], email: "Saw you’re hiring for reception. Could online booking take some of the load?", reply: "Good timing. Can we talk Tuesday?" },
  { label: "Estate agents", initials: "LB", name: "L. Brooks", role: "Branch director", facts: ["40 listings", "Runs Meta ads", "Slow replies"], email: "Your listings look great. Would faster replies to viewing requests help?", reply: "Yes, send me some details." },
  { label: "SaaS companies", initials: "JK", name: "J. Kim", role: "Head of Sales", facts: ["25 staff", "Uses HubSpot", "New product"], email: "Congrats on the launch. Who is following up on trial sign ups?", reply: "Honestly, nobody yet. Let’s chat." },
];
function LeadScene({ lead }: { lead: Lead }) {
  const labels = ["Prospect found", "Researched", "Message written", "Reply received"];
  const { watch, ...p } = usePlayer(labels.length, 2200);
  return (
    <div ref={watch}>
      <div className="sd-stage sd-lead">
        <div className="sd-call"><span className="ig-avatar">{lead.initials}</span><span><b>{lead.name}</b><small>{lead.role}</small></span><Pop on={p.step >= 1} className="ig-chip is-good">Good match</Pop></div>
        <div className="sd-facts">{lead.facts.map((f) => <Pop key={f} on={p.step >= 1} className="ig-chip">{f}</Pop>)}</div>
        <Pop on={p.step >= 2} className="sd-mail"><small><Logo name="gmail.svg" size={14} />Personal message</small>{lead.email}</Pop>
        <Pop on={p.step >= 3} className="ig-msg is-ai">{lead.reply}</Pop>
      </div>
      <PlayerBar labels={labels} step={p.step} playing={p.playing} onToggle={p.toggle} onGo={p.go} name="sample lead" />
    </div>
  );
}

/* ── CRM ───────────────────────────────────────────────── */
const STAGES: { name: string; auto: { icon: AiIcon; text: string } }[] = [
  { name: "New", auto: { icon: "mail", text: "Welcome message sent" } },
  { name: "Call", auto: { icon: "calendar", text: "Booking link and reminder sent" } },
  { name: "Quote", auto: { icon: "refresh", text: "Follow up set for 2 days" } },
  { name: "Won", auto: { icon: "launch", text: "Invoice and onboarding started" } },
];
const DEALS = [{ label: "Kitchen refit", value: "$8,200" }, { label: "Website build", value: "$3,400" }, { label: "Care plan", value: "$1,150" }];
function CrmScene({ deal }: { deal: (typeof DEALS)[number] }) {
  const { watch, ...p } = usePlayer(STAGES.length, 2200);
  const stage = STAGES[p.step]!;
  return (
    <div ref={watch}>
      <div className="sd-stage">
        <div className="sd-board">
          {STAGES.map((st, i) => (
            <div key={st.name} className={cn("sd-col", i === p.step && "is-now")}>
              <button type="button" onClick={() => p.go(i)} aria-label={`Move deal to ${st.name}`}>{st.name}</button>
              {i === p.step && <div className={cn("sd-deal", i === STAGES.length - 1 && "is-won")}><b>{deal.value}</b>{deal.label}</div>}
              <div className="ig-card is-dim" />
              {i % 2 === 0 && <div className="ig-card is-dim" />}
            </div>
          ))}
        </div>
        <div key={stage.name} className="sd-result sd-in"><AiGlyph name={stage.auto.icon} size={18} /><span><small>Happens automatically</small>{stage.auto.text}</span></div>
      </div>
      <PlayerBar labels={STAGES.map((s) => `Stage: ${s.name}`)} step={p.step} playing={p.playing} onToggle={p.toggle} onGo={p.go} name="sample pipeline" />
    </div>
  );
}

/* ── Custom tools ──────────────────────────────────────── */
interface Doc { label: string; fields: [string, string][] }
const DOCS: Doc[] = [
  { label: "Invoice", fields: [["Supplier", "Oak & Co."], ["Total", "$1,284.00"], ["Due", "30 days"]] },
  { label: "Contract", fields: [["Client", "Northside Co."], ["Term", "12 months"], ["Notice", "60 days"]] },
  { label: "Application", fields: [["Name", "Sam Reed"], ["Role", "Site manager"], ["Start", "Next month"]] },
];
function DocScene({ doc }: { doc: Doc }) {
  const labels = ["Document uploaded", "AI reads it", "Details pulled out", "Checked and saved"];
  const { watch, ...p } = usePlayer(labels.length, 2000);
  return (
    <div ref={watch}>
      <div className="sd-stage sd-docs">
        <div className={cn("sd-doc", p.step === 1 && "is-scan")}>
          <b>{doc.label}</b>
          {[90, 70, 84, 60, 78, 46].map((w, i) => <span key={i} className={cn(p.step >= 2 && i % 2 === 1 && "is-hit")} style={{ width: `${w}%` }} />)}
        </div>
        <div className="sd-fields">
          {doc.fields.map(([k, v]) => <div key={k} className="sd-field"><small>{k}</small><Pop on={p.step >= 2}>{v}</Pop></div>)}
          <Pop on={p.step >= 3} className="sd-result"><AiGlyph name="check" size={18} />Approved by Maya</Pop>
        </div>
      </div>
      <PlayerBar labels={labels} step={p.step} playing={p.playing} onToggle={p.toggle} onGo={p.go} name="sample document" />
    </div>
  );
}

function ChatDemo() {
  const [i, setI] = useState(1);
  return (
    <Shell title="Try the chat" options={CHANNELS} active={i} onPick={setI}>
      <div key={i}><ChatScene /></div>
    </Shell>
  );
}

export function SolutionDemo({ slug }: { slug: SolutionSlug }) {
  switch (slug) {
    case "ai-voice-agents": return <Scenarios title="Follow a call" items={CALLS} render={(c) => <VoiceScene call={c} />} />;
    case "ai-chat-whatsapp-agents": return <ChatDemo />;
    case "workflow-automation": return <Scenarios title="Pick a trigger" items={FLOWS} render={(f) => <FlowScene flow={f} />} />;
    case "ai-lead-generation": return <Scenarios title="Follow a lead" items={LEADS} render={(l) => <LeadScene lead={l} />} />;
    case "crm-pipeline-setup": return <Scenarios title="Move a deal" items={DEALS} render={(d) => <CrmScene deal={d} />} />;
    case "custom-ai-tools": return <Scenarios title="Pick a document" items={DOCS} render={(d) => <DocScene doc={d} />} />;
  }
}
