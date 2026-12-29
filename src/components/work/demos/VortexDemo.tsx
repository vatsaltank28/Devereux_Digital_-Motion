"use client";

import { useEffect, useState, type FormEvent } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { Logo } from "@/components/solutions/usePlayer";
import { AiGlyph } from "@/components/services/ai/AiGlyph";
import { cn } from "@/lib/cn";
import { Choice, DemoFrame, Done, Stages, useJourney, useLater, type DemoProps } from "./kit";

const STEPS = ["Campaign", "Launch", "Invite", "Welcome", "Event"];
const CLIPS = ["Event highlights", "Giveaway", "Invite link only"] as const;
type Clip = (typeof CLIPS)[number];
/** Illustrative response: how strongly a clip pulls people in, and how many are still active a week later. */
const RESPONSE: Record<Clip, { pull: number; stay: number; note: string }> = {
  "Event highlights": { pull: 1, stay: 0.7, note: "People saw what they would be joining, so most stayed." },
  Giveaway: { pull: 1.25, stay: 0.4, note: "The most joins, but many came only for the prize." },
  "Invite link only": { pull: 0.3, stay: 0.25, note: "A bare link gives people no reason to join." },
};
const CHANNELS = [
  { name: "TikTok", logo: "tiktok.svg", base: 440 },
  { name: "YouTube creators", base: 330 },
  { name: "Gaming communities", base: 230 },
];
const ROLES = ["Shooters", "Role playing", "Tech and builds"] as const;
const GAMES = [{ name: "Squad battle", votes: 34 }, { name: "Speed run", votes: 21 }, { name: "Build contest", votes: 17 }];
const TICKS = 20;

export function VortexDemo({ onRestart }: DemoProps) {
  const j = useJourney();
  const { step, go, note } = j;
  const later = useLater();
  const reduced = usePrefersReducedMotion();
  const [clip, setClip] = useState<Clip>("Event highlights");
  const [on, setOn] = useState<string[]>(["TikTok", "YouTube creators"]);
  /** What was last launched. Results always belong to it, not to choices made since. */
  const [live, setLive] = useState<{ clip: Clip; on: string[] }>({ clip: "Event highlights", on: [] });
  const [tick, setTick] = useState(0);
  const [role, setRole] = useState<(typeof ROLES)[number] | null>(null);
  const [text, setText] = useState("");
  const [chat, setChat] = useState<{ who: string; text: string }[]>([]);
  const [vote, setVote] = useState<number | null>(null);
  const [going, setGoing] = useState(false);

  const r = RESPONSE[live.clip];
  const t = reduced ? TICKS : tick;
  const running = step === 1 && t < TICKS;
  const rows = CHANNELS.filter((c) => live.on.includes(c.name)).map((c) => ({ ...c, joins: Math.round(c.base * r.pull * (t / TICKS)) }));
  const total = rows.reduce((n, c) => n + c.joins, 0);
  const said = chat.some((m) => m.who === "You");
  const member = going ? 3 : role && said ? 2 : j.reached >= 3 ? 1 : 0;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setTick((n) => n + 1), 110);
    return () => clearTimeout(id);
  }, [running, tick]);

  const launch = () => {
    setTick(0);
    setLive({ clip, on });
    note({ icon: "launch", text: `Campaign live: ${clip.toLowerCase()}` }, { icon: "link", text: "Tracked invite link made for each channel" });
    go(1);
  };
  const say = (msg: string) => {
    if (!msg.trim()) return;
    setChat((c) => [...c, { who: "You", text: msg.trim() }]);
    setText("");
    note({ icon: "chat", text: "First message sent" });
    if (!said) later(() => setChat((c) => [...c, { who: "Kai", text: "Welcome! We play most evenings, come and join us." }]), 900);
  };

  const hints = [
    "Choose a clip and channels, then launch.",
    running ? "Members are joining. Watch each channel." : "Try another clip and compare, or join as a new member.",
    "You tapped the link. Accept the invite.",
    role && said ? "Quest complete. You count as an active member." : "Pick a role and say hello to finish the welcome quest.",
    going ? "That is the full journey, from clip to active member." : "Vote for a game and save your place.",
  ];

  return (
    <DemoFrame
      title="Vortex Hub community growth demo"
      brand="vortex"
      steps={STEPS}
      journey={j}
      onRestart={onRestart}
      hint={hints[step]!}
      place={step < 2 ? "Campaign manager" : "Vortex Hub on Discord"}
      panel={
        step < 2 ? (
          <dl className="md-stats">
            <div><dt>New members</dt><dd>{step === 1 ? total : 0}</dd></div>
            <div><dt>Active a week later</dt><dd>{step === 1 && !running ? Math.round(total * r.stay) : "–"}</dd></div>
          </dl>
        ) : (
          <Stages title="This person is" items={["Invited", "Joined", "Active", "Regular"]} now={member} />
        )
      }
    >
      {step === 0 && (
        <div className="md-stack">
          <Choice label="Clip" options={CLIPS} value={clip} onChange={setClip} />
          <div role="group" aria-label="Channels">
            <p className="md-label">Channels</p>
            <div className="md-stack is-tight">
              {CHANNELS.map((c) => (
                <label key={c.name} className="md-toggle">
                  <input type="checkbox" checked={on.includes(c.name)} onChange={() => setOn((l) => (l.includes(c.name) ? l.filter((x) => x !== c.name) : [...l, c.name]))} />
                  <span><b>{c.name}</b></span>
                  {c.logo && <Logo name={c.logo} size={18} />}
                </label>
              ))}
            </div>
          </div>
          <button type="button" disabled={!on.length} onClick={launch} className="md-btn">{on.length ? "Launch campaign" : "Choose a channel"}</button>
        </div>
      )}

      {step === 1 && (
        <div className="md-stack">
          <h3>{running ? "Members joining" : `First week: ${live.clip.toLowerCase()}`}</h3>
          <ul className="md-bars">
            {rows.map((c) => (
              <li key={c.name}><span>{c.name}<b>{c.joins}</b></span><i style={{ transform: `scaleX(${c.joins / 550})` }} /></li>
            ))}
          </ul>
          {!running && <p>{r.note} <b>{Math.round(r.stay * 100)}% stayed active.</b></p>}
          <div className="md-row">
            <button type="button" disabled={running} onClick={() => { note({ icon: "trend", text: `${total} joins tracked by channel` }); go(2); }} className="md-btn">Join as a member</button>
            <button type="button" disabled={running} onClick={() => go(0)} className="md-btn is-quiet">Change the clip</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="md-stack md-hero">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
          <img src="/work/campaigns/vortex-hub-logo.jpg" alt="Vortex Hub" width={1600} height={1000} className="md-logo is-round" />
          <h3>You have been invited to Vortex Hub</h3>
          <p>Gaming, tech and weekly events.</p>
          <button type="button" onClick={() => { note({ icon: "lead", text: `Member joined from ${rows[0]?.name ?? "TikTok"}` }, { icon: "chat", text: "Welcome quest sent" }); go(3); }} className="md-btn">Accept invite</button>
        </div>
      )}

      {step === 3 && (
        <div className="md-server">
          <ul className="md-rooms" aria-label="Channels">
            {["welcome", "general", role ? role.toLowerCase().replace(/ /g, "-") : "locked", "events"].map((c, i) => (
              <li key={i} className={cn(i > 0 && !role && "is-locked", i === (role ? 1 : 0) && "is-now")}># {c}</li>
            ))}
          </ul>
          <div className="md-stack">
            <Choice label="1. Pick a role" options={ROLES} value={role} onChange={(v) => { setRole(v); note({ icon: "puzzle", text: "Role chosen: matching channels unlocked" }); }} />
            <p className="md-label">2. Say hello in general</p>
            {chat.length > 0 && <div className="md-chat" role="log" aria-label="General channel">{chat.map((m, i) => <p key={i}><b>{m.who}</b> {m.text}</p>)}</div>}
            <form className="md-inline" onSubmit={(e: FormEvent) => { e.preventDefault(); say(text); }}>
              <input aria-label="Message general" placeholder={role ? "Type a message" : "Pick a role first"} disabled={!role} value={text} maxLength={80} onChange={(e) => setText(e.target.value)} autoComplete="off" />
              <button type="submit" disabled={!role} className="md-btn is-quiet">Send</button>
            </form>
            {role && !said && <button type="button" onClick={() => say("Hey everyone, happy to be here!")} className="md-btn is-quiet">Send “Hey everyone, happy to be here!”</button>}
            <button type="button" disabled={!role || !said} onClick={() => { note({ icon: "check", text: "Welcome quest finished: member activated" }); go(4); }} className="md-btn">See this week’s event</button>
          </div>
        </div>
      )}

      {step === 4 && (going ? (
        <Done title="Your place is saved"><p>A reminder goes out an hour before. Weekly events are what turn a new join into a regular.</p></Done>
      ) : (
        <div className="md-stack">
          <h3>Friday community night</h3>
          <p>What should we play?</p>
          <div className="md-poll" role="group" aria-label="Vote for a game">
            {GAMES.map((g, i) => {
              const votes = g.votes + (vote === i ? 1 : 0);
              return (
                <button key={g.name} type="button" aria-pressed={vote === i} onClick={() => { setVote(i); note({ icon: "chart", text: "Event vote counted" }); }}>
                  {vote !== null && <i aria-hidden="true" style={{ transform: `scaleX(${votes / 40})` }} />}
                  <span>{g.name}</span>{vote !== null && <b>{votes}</b>}
                </button>
              );
            })}
          </div>
          <button type="button" disabled={vote === null} onClick={() => { setGoing(true); note({ icon: "calendar", text: "Event place saved, reminder scheduled" }, { icon: "refresh", text: "Retention tracked for 30 days" }); }} className="md-btn">Save my place</button>
          {vote === null && <p className="md-quiet"><AiGlyph name="chart" size={16} /> Vote to see the results</p>}
        </div>
      ))}
    </DemoFrame>
  );
}
