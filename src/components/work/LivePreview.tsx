"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";

type Device = "desktop" | "mobile";

/**
 * The client's real website running inside the case study (never a recording or screenshot).
 * The iframe is only created when the frame nears the viewport or the visitor asks for it.
 * It scrolls independently; at its scroll boundaries the page continues to scroll (no trap).
 * If the site never finishes loading, an honest error state links to the live site instead.
 */
export function LivePreview({ url, domain, title, initial = "desktop", phoneOnly = false }: { url: string; domain: string; title: string; initial?: Device; phoneOnly?: boolean }) {
  const shell = useRef<HTMLDivElement>(null);
  const [device, setDevice] = useState<Device>(phoneOnly ? "mobile" : initial);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [full, setFull] = useState(false);

  // Mount the iframe only when the preview is about to be seen.
  useEffect(() => {
    const el = shell.current;
    if (!el || near) return;
    const io = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) {
        setNear(true);
        io.disconnect();
      }
    }, { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  // Still not loaded after 20s: say so honestly and offer the live site, while the frame keeps trying.
  useEffect(() => {
    if (!near || loaded) return;
    // Heavy sites fire "load" late although they paint early: lift the cover after 6s regardless.
    const r = setTimeout(() => setReveal(true), 6000);
    const t = setTimeout(() => setFailed(true), 25000);
    return () => { clearTimeout(r); clearTimeout(t); };
  }, [near, loaded]);

  // Expanded view: lock the page behind it and close on Escape.
  useEffect(() => {
    if (!full) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [full]);

  const switchTo = (d: Device) => {
    // Same document, new width: the site re-lays itself out like a resized browser (no reload).
    setDevice(d);
  };

  return (
    <div ref={shell} className={`lp ${full ? "lp-full" : ""}`} data-device={device} role={full ? "dialog" : undefined} aria-modal={full || undefined} aria-label={full ? `${title} live preview` : undefined}>
      <div className="lp-bar">
        <span className="lp-dots" aria-hidden="true"><span /><span /><span /></span>
        <span className="lp-url" title={url}>
          <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.2" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
          {domain}
        </span>
        <span className="lp-live" aria-label="Live website"><span aria-hidden="true" />Live</span>
        {!phoneOnly && (
          <div className="lp-switch" role="group" aria-label="Preview size">
            {(["desktop", "mobile"] as const).map((d) => (
              <button key={d} type="button" aria-pressed={device === d} onClick={() => switchTo(d)}>
                {d === "desktop" ? "Desktop" : "Mobile"}
              </button>
            ))}
          </div>
        )}
        <button type="button" className="lp-icon" onClick={() => { setFull((f) => !f); setNear(true); }} aria-label={full ? "Close expanded preview" : "Expand preview"}>
          {full ? (
            <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
          ) : (
            <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5L9 7M2.5 13.5L7 9" /></svg>
          )}
        </button>
        <a href={url} target="_blank" rel="noopener noreferrer" className="lp-icon" aria-label={`Open ${domain} in a new tab`} onClick={() => track("live_project_click", { url })}>
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 2.5h4.5V7M13.5 2.5L7 9M11.5 9.5v3a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3" /></svg>
        </a>
      </div>

      <div className="lp-stage">
        <div className="lp-viewport">
          {near && (
            <iframe
              src={url}
              title={`${title}: live website`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              onLoad={() => { setLoaded(true); setFailed(false); }}
            />
          )}
          {!loaded && !reveal && (
            <div className="lp-state" aria-live="polite">
              {near ? (
                <><span className="lp-spinner" aria-hidden="true" />Loading the live website…</>
              ) : (
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setNear(true)}>Load live preview</button>
              )}
            </div>
          )}
          {failed && !loaded && (
            <p className="lp-slow" role="status">
              Still loading? <a href={url} target="_blank" rel="noopener noreferrer">Open {domain} in a new tab ↗</a>
            </p>
          )}
        </div>
      </div>
      <p className="lp-hint">
        {device === "mobile" ? "Real mobile layout at phone width. Scroll and tap inside the phone." : "This is the real website. Scroll and click inside the frame."}
      </p>
    </div>
  );
}
