"use client";

import type { ReactNode } from "react";
import { aiUseCases } from "@/data/aiAutomation";
import { AiGlyph } from "@/components/services/ai/AiGlyph";
import { cn } from "@/lib/cn";
import { Logo, PlayerBar, Pop, usePlayer } from "./usePlayer";

/** Step 0 is always "the old way"; steps 1..n follow the use case's own steps. */
type Scene = (p: { s: number }) => ReactNode;

const Arrow = ({ on }: { on: boolean }) => <span className={cn("ig-arrow", on && "is-on")} />;
const Person = ({ children }: { children: string }) => <span className="ig-avatar">{children}</span>;

function Stage({ s, before, children }: { s: number; before: ReactNode; children: ReactNode }) {
  return (
    <div className={cn("ig-stage", s === 0 && "is-before")} aria-hidden="true">
      <div className={cn("ig-layer ig-old", s === 0 && "is-on")}>{before}</div>
      <div className={cn("ig-layer ig-flow", s > 0 && "is-on")}>{children}</div>
    </div>
  );
}

const Enquiries: Scene = ({ s }) => (
  <Stage
    s={s}
    before={
      <>
        <div className="ig-pile">
          {["Are you open Sunday?", "Open on Sunday?", "Sunday hours?", "Are you open Sunday?"].map((t, i) => <span key={i} className="ig-msg" style={{ "--i": i } as React.CSSProperties}>{t}</span>)}
        </div>
        <span className="ig-alert">12 unread</span>
      </>
    }
  >
    <div className="ig-panel">
      <Pop on={s >= 1} className="ig-msg">Are you open Sunday?</Pop>
      <Pop on={s >= 2} className="ig-msg is-ai">Yes, 10 to 4. Shall I book you in?</Pop>
      <Pop on={s >= 3} className="ig-msg">Yes please. I’m Sam.</Pop>
    </div>
    <Arrow on={s >= 3} />
    <div className="ig-panel">
      <p className="ig-cap"><AiGlyph name="database" size={14} />Contact</p>
      {["Sam", "Sunday visit", "Email saved"].map((t, i) => (
        <Pop key={t} on={s >= 3} className="ig-row"><i style={{ transitionDelay: `${i * 0.15}s` }}>✓</i>{t}</Pop>
      ))}
    </div>
    <Arrow on={s >= 4} />
    <div className="ig-panel ig-center">
      <Pop on={s >= 4} className="ig-center">
        <Person>M</Person>
        <b>Maya joins</b>
        <span className="ig-chip is-good">Full chat attached</span>
      </Pop>
    </div>
  </Stage>
);

const Leads: Scene = ({ s }) => (
  <Stage
    s={s}
    before={
      <div className="ig-scatter">
        {["whatsapp.svg", "instagram.svg", "gmail.svg", "messenger.svg", "googlesheets.svg"].map((l, i) => (
          <span key={l} className="ig-note" style={{ "--i": i } as React.CSSProperties}><Logo name={l} size={22} />?</span>
        ))}
        <span className="ig-alert">Who replied?</span>
      </div>
    }
  >
    <div className="ig-panel ig-logos">
      {["whatsapp.svg", "instagram.svg", "gmail.svg", "meta.svg"].map((l, i) => (
        <Pop key={l} on={s >= 1} className="ig-tile"><Logo name={l} size={22} /><em style={{ animationDelay: `${i * 0.25}s` }} /></Pop>
      ))}
    </div>
    <Arrow on={s >= 2} />
    <div className="ig-panel">
      <p className="ig-cap"><AiGlyph name="spark" size={14} />AI</p>
      <Pop on={s >= 2} className="ig-row"><i>✓</i>Alex, Northside Co.</Pop>
      <Pop on={s >= 2} className="ig-row"><i>✓</i>Budget: $5k</Pop>
      <Pop on={s >= 3}><div className="ig-meter"><span style={{ width: s >= 3 ? "88%" : "0%" }} /></div><span className="ig-chip is-hot">Hot lead</span></Pop>
    </div>
    <Arrow on={s >= 4} />
    <div className="ig-panel">
      <p className="ig-cap"><AiGlyph name="pipeline" size={14} />CRM</p>
      <div className="ig-lanes">
        <span><Pop on={s >= 4} className="ig-card">Alex</Pop></span>
        <span><div className="ig-card is-dim" /></span>
        <span><div className="ig-card is-dim" /></span>
      </div>
      <Pop on={s >= 5} className="ig-toast"><Logo name="slack.svg" size={14} />New hot lead</Pop>
    </div>
  </Stage>
);

const BUSY = [1, 3, 4, 7, 9, 12, 14];
const Booking: Scene = ({ s }) => (
  <Stage
    s={s}
    before={
      <>
        <div className="ig-pingpong">
          {["Tuesday at 2?", "Can’t. Wednesday?", "Wednesday is full", "Friday then?"].map((t, i) => <span key={t} className={cn("ig-msg", i % 2 === 1 && "is-right")}>{t}</span>)}
        </div>
        <span className="ig-alert">3 missed calls</span>
      </>
    }
  >
    <div className="ig-panel">
      <Pop on={s >= 1} className="ig-msg">Any slots on Thursday?</Pop>
      <Pop on={s >= 2} className="ig-msg is-ai">2:00 pm is free. Booked!</Pop>
    </div>
    <Arrow on={s >= 2} />
    <div className="ig-panel">
      <p className="ig-cap"><Logo name="googlecalendar.svg" size={14} />This week</p>
      <div className="ig-cal">
        {["M", "T", "W", "T", "F"].map((d, i) => <small key={i}>{d}</small>)}
        {Array.from({ length: 15 }, (_, i) => (
          <span key={i} className={cn(BUSY.includes(i) && "is-busy", i === 8 && s >= 2 && "is-pick", i === 8 && s >= 3 && "is-set")}>{i === 8 && s >= 3 ? "2pm" : ""}</span>
        ))}
      </div>
    </div>
    <Arrow on={s >= 4} />
    <div className="ig-panel ig-center">
      <div className={cn("ig-phone", s >= 4 && "is-buzz")}>
        <Pop on={s >= 4} className="ig-toast"><AiGlyph name="calendar" size={14} />Tomorrow, 2pm</Pop>
      </div>
    </div>
  </Stage>
);

const Reporting: Scene = ({ s }) => (
  <Stage
    s={s}
    before={
      <>
        <div className="ig-sheets">
          {[0, 1, 2].map((i) => <div key={i} className="ig-sheet" style={{ "--i": i } as React.CSSProperties}>{Array.from({ length: 16 }, (_, k) => <span key={k} />)}</div>)}
        </div>
        <span className="ig-alert">Copy. Paste. Repeat.</span>
      </>
    }
  >
    <div className="ig-panel ig-logos">
      {["googlesheets.svg", "googleanalytics.svg", "shopify.svg", "quickbooks.svg"].map((l, i) => (
        <Pop key={l} on={s >= 1} className="ig-tile"><Logo name={l} size={22} /><em style={{ animationDelay: `${i * 0.25}s` }} /></Pop>
      ))}
    </div>
    <Arrow on={s >= 2} />
    <div className="ig-panel">
      <p className="ig-cap"><AiGlyph name="chart" size={14} />Weekly report</p>
      <div className="ig-bars">
        {[38, 52, 46, 68, 60, 86].map((h, i) => (
          <span key={i} style={{ height: s >= 3 ? `${h}%` : s >= 2 ? "14%" : "4%", transitionDelay: `${i * 0.07}s` }} />
        ))}
      </div>
      <Pop on={s >= 3} className="ig-row"><i>✓</i>Summary written</Pop>
    </div>
    <Arrow on={s >= 4} />
    <div className="ig-panel ig-center">
      <Pop on={s >= 4} className="ig-center">
        <div className="ig-people"><Person>M</Person><Person>J</Person><Person>K</Person></div>
        <b>Monday, 9:00</b>
        <span className="ig-chip is-good">Sent to the team</span>
      </Pop>
    </div>
  </Stage>
);

const Lines = ({ on, n = 4 }: { on: boolean; n?: number }) => (
  <div className={cn("ig-lines", on && "is-on")}>{Array.from({ length: n }, (_, i) => <span key={i} style={{ "--i": i } as React.CSSProperties} />)}</div>
);

const Content: Scene = ({ s }) => (
  <Stage
    s={s}
    before={
      <>
        <div className="ig-posts">
          {["instagram.svg", "linkedin.svg", "gmail.svg"].map((l) => <div key={l} className="ig-panel"><Logo name={l} size={20} /><Lines on n={3} /></div>)}
        </div>
        <span className="ig-alert">Written three times</span>
      </>
    }
  >
    <div className="ig-panel">
      <p className="ig-cap"><AiGlyph name="target" size={14} />Brief</p>
      <Pop on={s >= 1} className="ig-msg">Spring offer, friendly tone</Pop>
    </div>
    <Arrow on={s >= 2} />
    <div className="ig-panel">
      <p className="ig-cap"><AiGlyph name="spark" size={14} />AI draft</p>
      <Lines on={s >= 2} />
      <Pop on={s >= 3} className="ig-row"><Person>J</Person><span className="ig-chip is-good">Approved ✓</span></Pop>
    </div>
    <Arrow on={s >= 4} />
    <div className="ig-panel">
      {([["instagram.svg", "Tue 9:00"], ["linkedin.svg", "Wed 8:30"], ["gmail.svg", "Thu 10:00"]] as const).map(([l, t]) => (
        <Pop key={l} on={s >= 4} className="ig-row"><Logo name={l} size={18} />{t}</Pop>
      ))}
    </div>
  </Stage>
);

const SCENES: Scene[] = [Enquiries, Leads, Booking, Reporting, Content];

function UseCase({ index }: { index: number }) {
  const u = aiUseCases[index]!;
  const Scene = SCENES[index]!;
  const labels = ["The old way", ...u.steps];
  const { watch, step, playing, toggle, go } = usePlayer(labels.length);
  return (
    <figure ref={watch} className="ig-figure">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-lg font-semibold">{u.title}</h3>
        <span className="ai-tag">Example</span>
      </div>
      <Scene s={step} />
      <PlayerBar labels={labels} step={step} playing={playing} onToggle={toggle} onGo={go} name={u.title} />
      {/* The same story in words for screen readers. */}
      <figcaption className="sr-only">Before: {u.before} After: {u.after}</figcaption>
    </figure>
  );
}

export function UseCaseInfographics() {
  return (
    <ul className="ai-cases mt-10">
      {aiUseCases.map((u, i) => <li key={u.title}><UseCase index={i} /></li>)}
    </ul>
  );
}
