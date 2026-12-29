"use client";

/* eslint-disable @next/next/no-img-element -- small static campaign image */
import { useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";
import { Choice, DemoFrame, Done, Stages, useJourney, type DemoProps } from "./kit";

const STEPS = ["Ad", "Landing page", "Sign up", "First tasks", "Upgrade"];
const CHANNELS = ["Google Search", "Meta feed"] as const;
const TEAMS = ["Freelancer", "Small team", "Agency"] as const;
type Channel = (typeof CHANNELS)[number];

/** The landing page repeats the promise of the ad that was clicked. */
const PROMISE: Record<Channel, { ad: string; page: string }> = {
  "Google Search": { ad: "Task Management for Small Teams", page: "Task management your whole team will actually use." },
  "Meta feed": { ad: "Get five hours of your week back.", page: "Get five hours of your week back." },
};

export function NexoraDemo({ onRestart }: DemoProps) {
  const j = useJourney();
  const { step, go, note } = j;
  const [channel, setChannel] = useState<Channel>("Google Search");
  const [left, setLeft] = useState(false);
  const [email, setEmail] = useState("alex@example.com");
  const [part, setPart] = useState<1 | 2>(1);
  const [team, setTeam] = useState<(typeof TEAMS)[number] | null>(null);
  const [tasks, setTasks] = useState([{ text: "Plan the product launch", done: false }]);
  const [draft, setDraft] = useState("");
  const [invited, setInvited] = useState(false);
  const [yearly, setYearly] = useState(false);
  const [paid, setPaid] = useState(false);

  const added = tasks.length > 1;
  const finished = tasks.some((t) => t.done);
  const activated = added && finished && invited;
  const registered = j.reached >= 3;
  const logo = channel === "Google Search" ? "googleads.svg" : "meta.svg";

  const clickAd = () => {
    note(left ? { logo: "meta.svg", text: "Reminder ad clicked: visitor is back" } : { logo, text: `Ad click from ${channel}` }, { icon: "target", text: "Landing page matched to the ad" });
    go(1);
  };
  const leave = () => {
    setLeft(true);
    note({ icon: "target", text: "Left without signing up: added to retargeting" }, { logo: "meta.svg", text: "Reminder ad shown" });
    go(0);
  };
  const addTask = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setTasks((t) => [...t, { text: draft.trim(), done: false }]);
    setDraft("");
    note({ icon: "content", text: "First task created" });
  };

  const hints = [
    left ? "The visitor left, so Nexora follows up. Click the reminder ad." : "Pick a channel, then click the ad.",
    registered ? "This person has already signed up. Continue from the First tasks tab." : "Start the trial, or leave and see how the campaign brings you back.",
    part === 1 ? "Step 1 of 2. Continue with the sample email." : "Step 2 of 2. Choose a team type.",
    activated ? "All three done. This user is activated." : "Add a task, tick one off and invite a teammate.",
    paid ? "That is the full journey, from ad to subscriber." : "The trial is ending. Choose a plan to upgrade.",
  ];

  return (
    <DemoFrame
      title="Nexora SaaS campaign demo"
      brand="nexora"
      steps={STEPS}
      journey={j}
      onRestart={onRestart}
      hint={hints[step]!}
      place={step === 0 ? (left || channel === "Meta feed" ? "Meta feed" : "Search results") : step < 3 ? "nexora / start" : "Nexora app"}
      panel={<Stages title="This person is" items={["Visitor", "Registered", "Activated", "Subscriber"]} now={paid ? 3 : registered && activated ? 2 : registered ? 1 : 0} />}
    >
      {step === 0 && (
        <div className="md-stack">
          {!left && <Choice label="Where do they see it?" options={CHANNELS} value={channel} onChange={setChannel} />}
          {!left && channel === "Google Search" ? (
            <>
              <p className="md-search">task app for small teams</p>
              <button type="button" onClick={clickAd} className="md-card md-ad">
                <small><b>Sponsored</b> · Nexora</small>
                <strong>{PROMISE[channel].ad}</strong>
                <span>Projects, tasks and deadlines in one place. Start free, no card needed.</span>
              </button>
              <div className="md-ghost" aria-hidden="true"><i /><i /><i /></div>
            </>
          ) : (
            <div className="md-card md-post">
              <p className="md-by"><span className="md-mono">N</span><span><b>Nexora</b><small>Sponsored</small></span></p>
              <p>{left ? "Still juggling tasks across five apps? Your free trial is waiting." : PROMISE["Meta feed"].ad}</p>
              <img src="/work/campaigns/nexora.jpg" alt="Laptop showing a project dashboard" width={1200} height={750} loading="lazy" />
              <button type="button" onClick={clickAd} className="md-btn">{left ? "Come back and try it" : "Try Nexora free"}</button>
            </div>
          )}
        </div>
      )}

      {step === 1 && (
        <div className="md-stack md-hero">
          <img src="/work/campaigns/nexora-logo.jpg" alt="Nexora" width={1600} height={1000} className="md-logo" />
          <h3>{PROMISE[left ? "Meta feed" : channel].page}</h3>
          <p>Plan projects, share tasks and see what is due today, without the spreadsheet.</p>
          <div className="md-row">
            <button type="button" onClick={() => { note({ icon: "lead", text: "Trial started" }); go(2); }} className="md-btn">Start free trial</button>
            {!left && !registered && <button type="button" onClick={leave} className="md-btn is-quiet">Leave the page</button>}
          </div>
          <ul className="md-ticks"><li>14 day trial</li><li>No card needed</li><li>Two step sign up</li></ul>
        </div>
      )}

      {step === 2 && (
        <div className="md-stack">
          <h3>{part === 1 ? "Create your account" : "Who is it for?"}</h3>
          {part === 1 ? (
            <form className="md-stack" onSubmit={(e) => { e.preventDefault(); note({ icon: "lead", text: "Lead captured: email saved" }); setPart(2); }}>
              <label className="md-field">Work email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" /></label>
              <button type="submit" className="md-btn">Continue</button>
            </form>
          ) : (
            <>
              <Choice label="Team type" options={TEAMS} value={team} onChange={setTeam} />
              <button
                type="button"
                disabled={!team}
                className="md-btn"
                onClick={() => {
                  note({ logo: "googleanalytics.svg", text: "Registration recorded as a conversion" }, { icon: "mail", text: `Welcome email sent: ${team} setup guide` });
                  go(3);
                }}
              >
                Create workspace
              </button>
            </>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="md-stack">
          <h3>{team ?? "Your"} workspace</h3>
          <ul className="md-list">
            {tasks.map((t, i) => (
              <li key={i}>
                <label>
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() => { setTasks((all) => all.map((x, n) => (n === i ? { ...x, done: !x.done } : x))); note({ icon: "check", text: "First task completed" }); }}
                  />
                  <span className={cn(t.done && "is-struck")}>{t.text}</span>
                </label>
              </li>
            ))}
          </ul>
          <form className="md-inline" onSubmit={addTask}>
            <input aria-label="New task" placeholder="Add a task" value={draft} maxLength={60} onChange={(e) => setDraft(e.target.value)} autoComplete="off" />
            <button type="submit" className="md-btn is-quiet">Add</button>
          </form>
          <button type="button" disabled={invited} onClick={() => { setInvited(true); note({ icon: "support", text: "Teammate invited" }); }} className="md-btn is-quiet">{invited ? "Maya invited" : "Invite Maya"}</button>
          <button type="button" disabled={!activated} onClick={() => { note({ icon: "trend", text: "User activated: trial to paid messages start" }); go(4); }} className="md-btn">{activated ? "Skip to day 12 of the trial" : `${[added, finished, invited].filter(Boolean).length} of 3 done`}</button>
        </div>
      )}

      {step === 4 && (paid ? (
        <Done title="Alex is now a subscriber"><p>The sale is credited to {left ? "the reminder ad on Meta" : channel}, so the budget can move to what works.</p></Done>
      ) : (
        <div className="md-stack">
          <h3>Your trial ends in 2 days</h3>
          <p>Keep your {tasks.length} tasks and your team’s workspace.</p>
          <Choice label="Billing" options={["Monthly", "Yearly"] as const} value={yearly ? "Yearly" : "Monthly"} onChange={(v) => setYearly(v === "Yearly")} />
          <p className="md-price"><b>${yearly ? 24 : 29}</b> a month{yearly && ", billed yearly"}</p>
          <button type="button" onClick={() => { setPaid(true); note({ logo: "stripe.svg", text: `Subscription started: ${yearly ? "yearly" : "monthly"} plan` }, { icon: "chart", text: "Revenue linked back to the ad" }); }} className="md-btn">Upgrade</button>
        </div>
      ))}
    </DemoFrame>
  );
}
