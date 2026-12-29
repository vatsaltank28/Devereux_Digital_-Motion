"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Choice, DemoFrame, Done, Stages, useJourney, type DemoProps } from "./kit";

const STEPS = ["Search", "Service page", "Enquiry", "Follow up", "Pipeline"];
const SEARCHES = [
  { q: "operations consultant for small business", ad: "Operations Consulting for Growing Firms", page: "Fix the bottleneck that is slowing your business down." },
  { q: "business growth advisor near me", ad: "Growth Advisory for Small Businesses", page: "A clear plan for your next stage of growth." },
  { q: "what does a consultant do", ad: null, page: "" },
] as const;
const ROLES = ["Owner or director", "Manager", "Researching for someone"] as const;
const SIZES = ["Just me", "2 to 20 people", "More than 20"] as const;
const WHEN = ["This month", "This quarter", "No date yet"] as const;
/** Points per answer, in the same order as the options above. */
const POINTS = [[35, 20, 5], [10, 30, 35], [30, 20, 5]] as const;
const QUALIFIED = 60;
const SLOTS = ["Tue 10:00", "Wed 14:30", "Thu 09:15"] as const;
const COLUMNS = ["New", "Qualified", "Consultation", "Proposal", "Client"];
const MOVES: Record<number, { label: string; text: string }> = {
  2: { label: "Hold the consultation", text: "Consultation notes saved, proposal prepared" },
  3: { label: "Sign the client", text: "Client signed: sale linked to the search term" },
};

export function StratfordDemo({ onRestart }: DemoProps) {
  const j = useJourney();
  const { step, go, note } = j;
  const [search, setSearch] = useState<number | null>(null);
  /** The search that brought them to the page. A filtered search never does. */
  const [matched, setMatched] = useState(0);
  const [name, setName] = useState("Jordan Lee");
  const [role, setRole] = useState<(typeof ROLES)[number] | null>(null);
  const [size, setSize] = useState<(typeof SIZES)[number] | null>(null);
  const [when, setWhen] = useState<(typeof WHEN)[number] | null>(null);
  const [guide, setGuide] = useState(false);
  const [slot, setSlot] = useState<(typeof SLOTS)[number] | null>(null);
  const [column, setColumn] = useState(2);

  const s = SEARCHES[search ?? 0]!;
  const from = SEARCHES[matched]!;
  const score = Math.min(100,
    (role ? POINTS[0][ROLES.indexOf(role)]! : 0) + (size ? POINTS[1][SIZES.indexOf(size)]! : 0) + (when ? POINTS[2][WHEN.indexOf(when)]! : 0) + (guide ? 30 : 0));
  const ready = Boolean(name.trim() && role && size && when);
  const qualified = score >= QUALIFIED;
  const submitted = j.reached >= 3;
  const stage = j.reached >= 4 ? column : submitted && qualified ? 1 : 0;

  const pick = (i: number) => {
    setSearch(i);
    if (SEARCHES[i]!.ad) {
      setMatched(i);
      note({ logo: "googleads.svg", text: "High intent search: ad shown" });
    }
    else note({ icon: "target", text: "Low intent search filtered out: no money spent" });
  };
  const submit = () => {
    note({ icon: "lead", text: "Enquiry received and scored" }, { logo: "hubspot.svg", text: "Lead added to the CRM with its search term" });
    note(qualified ? { icon: "calendar", text: "Qualified: booking link sent the same day" } : { icon: "mail", text: "Not ready yet: helpful guide sent instead" });
    go(3);
  };

  const hints = [
    search === null ? "Choose what the prospect searches for." : s.ad ? "Click the ad to visit the page." : "The ad stays hidden here to protect the budget. Try another search.",
    "The page answers the search. Request a consultation.",
    "Answer as the prospect and watch the score change.",
    qualified ? "The lead qualifies. Pick a time for the call." : "Not ready to buy yet. Open the guide as the prospect.",
    column === 4 ? "That is the full journey, from search to client." : "Now act as Stratford and move the lead forward.",
  ];

  return (
    <DemoFrame
      title="Stratford Consulting lead generation demo"
      brand="stratford"
      steps={STEPS}
      journey={j}
      onRestart={onRestart}
      hint={hints[step]!}
      place={["Search results", "stratford / consulting", "stratford / enquiry", "Prospect’s inbox", "Stratford CRM"][step]!}
      panel={
        <>
          <div className="md-score">
            <h3>Lead score</h3>
            <p><b>{score}</b> of 100 <span className={cn("ig-chip", qualified && "is-good")}>{qualified ? "Qualified" : score ? "Not qualified yet" : "Waiting"}</span></p>
            <div className="md-meter" aria-hidden="true"><i style={{ transform: `scaleX(${score / 100})` }} /><u style={{ left: `${QUALIFIED}%` }} /></div>
          </div>
          {submitted && <Stages title="Pipeline stage" items={COLUMNS} now={stage} />}
        </>
      }
    >
      {step === 0 && (
        <div className="md-stack">
          <Choice label="They search for" options={SEARCHES.map((x) => x.q)} value={search === null ? null : s.q} onChange={(q) => pick(SEARCHES.findIndex((x) => x.q === q))} />
          {search !== null && (
            <div key={search} className="md-stack md-in">
              {s.ad ? (
                <button type="button" onClick={() => { note({ icon: "link", text: "Ad click: sent to the matching service page" }); go(1); }} className="md-card md-ad">
                  <small><b>Sponsored</b> · Stratford Consulting</small>
                  <strong>{s.ad}</strong>
                  <span>Practical advice for small and medium businesses. Request a consultation in 60 seconds.</span>
                </button>
              ) : (
                <p className="md-card">No Stratford ad on this search. The person wants a definition, not a consultant.</p>
              )}
              <div className="md-ghost" aria-hidden="true"><i /><i /><i /></div>
            </div>
          )}
        </div>
      )}

      {step === 1 && (
        <div className="md-stack md-hero">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
          <img src="/work/campaigns/stratford-consulting-logo.jpg" alt="Stratford" width={1600} height={1000} className="md-logo" />
          <h3>{from.page}</h3>
          <p>Work with an adviser who starts with your numbers and leaves you with a plan.</p>
          <button type="button" onClick={() => { note({ icon: "content", text: "Enquiry form opened" }); go(2); }} className="md-btn">Request a consultation</button>
        </div>
      )}

      {step === 2 && (
        <form className="md-stack" onSubmit={(e) => { e.preventDefault(); if (ready) submit(); }}>
          <label className="md-field">Name<input value={name} required maxLength={40} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>
          <Choice label="Your role" options={ROLES} value={role} onChange={setRole} />
          <Choice label="Company size" options={SIZES} value={size} onChange={setSize} />
          <Choice label="When do you need help?" options={WHEN} value={when} onChange={setWhen} />
          <button type="submit" disabled={!ready} className="md-btn">Send enquiry</button>
        </form>
      )}

      {step === 3 && (qualified ? (
        <div className="md-stack">
          <h3>Thanks, {name.trim().split(" ")[0]}. When suits you?</h3>
          <p>{guide ? "Glad the guide helped. Choose a time to talk it through." : "Your enquiry is a good fit. Choose a time to speak with an adviser."}</p>
          <Choice label="Available times" options={SLOTS} value={slot} onChange={setSlot} />
          <button
            type="button"
            disabled={!slot}
            className="md-btn"
            onClick={() => { setColumn(2); note({ logo: "googlecalendar.svg", text: `Consultation booked: ${slot}` }, { icon: "mail", text: "Confirmation and reminder sent" }); go(4); }}
          >
            Book the call
          </button>
        </div>
      ) : (
        <div className="md-stack">
          <div className="md-card">
            <small>From Stratford Consulting</small>
            <h3>A short guide before you decide</h3>
            <p>Hi {name.trim().split(" ")[0]}, here are five questions to ask before hiring a consultant.</p>
            <button type="button" className="md-btn" onClick={() => { setGuide(true); note({ icon: "trend", text: "Guide opened: interest raised the score" }); }}>Open the guide</button>
          </div>
          {guide && <p role="status">The score went up but is still under {QUALIFIED}. Stratford keeps in touch and its advisers focus on stronger leads.</p>}
          {guide && <button type="button" onClick={() => go(2)} className="md-btn is-quiet">Change the answers</button>}
        </div>
      ))}

      {step === 4 && (column === 4 ? (
        <Done title={`${name.trim()} is now a client`}><p>The sale traces back to “{from.q}”, so more budget goes to searches like it.</p></Done>
      ) : (
        <div className="md-stack">
          <ol className="md-board">
            {COLUMNS.slice(0, 4).map((c, i) => (
              <li key={c} className={cn(i === column && "is-now")}>
                <h4>{c}</h4>
                {i === column ? <div className="md-lead md-in"><b>{name.trim()}</b>{i === 2 ? slot : "Sent today"}</div> : <span aria-hidden="true" />}
              </li>
            ))}
          </ol>
          <button type="button" className="md-btn" onClick={() => { note({ icon: "pipeline", text: MOVES[column]!.text }); setColumn(column + 1); }}>{MOVES[column]!.label}</button>
        </div>
      ))}
    </DemoFrame>
  );
}
