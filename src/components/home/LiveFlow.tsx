"use client";

import { useEffect, useRef, useState } from "react";

type Kind = "done" | "alert" | "agent";
const MARK: Record<Kind, string> = { done: "✓", alert: "◆", agent: "▶" };

/** Sample activity, looped. Not real client data: the card says so. */
const EVENTS: { kind: Kind; text: string }[] = [
  { kind: "alert", text: "New enquiry from website chat" },
  { kind: "agent", text: "AI agent replied in 4s" },
  { kind: "done", text: "Lead qualified, CRM updated" },
  { kind: "done", text: "Call booked for Thursday, 2pm" },
  { kind: "alert", text: "Missed call from +1 7··· 2210" },
  { kind: "agent", text: "Voice agent called back in 38s" },
  { kind: "done", text: "Quote request logged, team notified" },
  { kind: "done", text: "Follow up email sent" },
];
const VISIBLE = 4;
const STEP = 2200;
const RUNS = 152;

interface Row { id: number; time: string }
const clock = (ago = 0) => new Date(Date.now() - ago).toLocaleTimeString("en-GB", { hour12: false });
/** Fixed times, so the server and the first browser render match. */
const START: Row[] = ["09:41:02", "09:41:04", "09:41:06", "09:41:08"].map((time, id) => ({ id, time }));

/** Moving automation log for the homepage AI section. Runs only while on screen; can be paused; starts paused for reduced motion. */
export function LiveFlow() {
  const ref = useRef<HTMLElement>(null);
  const [rows, setRows] = useState(START);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let first = true;
    const io = new IntersectionObserver(([entry]) => {
      if (first) {
        first = false;
        setRows((r) => r.map((row, i) => ({ ...row, time: clock((r.length - 1 - i) * STEP) })));
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
      }
      setVisible(Boolean(entry?.isIntersecting));
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || paused) return;
    const timer = setInterval(() => setRows((r) => [...r.slice(1 - VISIBLE), { id: r[r.length - 1]!.id + 1, time: clock() }]), STEP);
    return () => clearInterval(timer);
  }, [visible, paused]);

  const last = rows[rows.length - 1]!.id;
  // One run is a full pass from enquiry to outcome: four events, about 15 minutes of manual work.
  const runs = RUNS + Math.floor((last + 1) / VISIBLE) - 1;

  return (
    <figure ref={ref} className="lf" aria-label="Sample automation workflow">
      <div className="lf-head">
        <span className="lf-name">devereux / lead-to-booking.flow</span>
        <button type="button" className="lf-state" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play the sample workflow" : "Pause the sample workflow"}>
          <i aria-hidden="true" className={paused ? "" : "is-on"} />{paused ? "paused" : "running"}
        </button>
      </div>
      <ol className="lf-log">
        {rows.map((r) => {
          const e = EVENTS[r.id % EVENTS.length]!;
          return (
            <li key={r.id} className={r.id >= VISIBLE ? "is-new" : undefined}>
              <time>{r.time}</time>
              <span aria-hidden="true" className={`lf-${e.kind}`}>{MARK[e.kind]}</span>
              <span>{e.text}</span>
            </li>
          );
        })}
      </ol>
      <dl className="lf-stats">
        <div><dt>Runs today</dt><dd>{runs}</dd></div>
        <div><dt>Hours saved</dt><dd>{(runs / 4).toFixed(1)}</dd></div>
        <div><dt>Humans woken</dt><dd>0</dd></div>
      </dl>
      <figcaption>Sample workflow with example figures</figcaption>
    </figure>
  );
}
