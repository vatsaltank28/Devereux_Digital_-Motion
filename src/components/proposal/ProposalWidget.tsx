"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { CloseIcon } from "@/components/ui/Icons";

const loadForm = () => import("./ProposalForm");
const ProposalForm = dynamic(() => loadForm().then((m) => m.ProposalForm), { ssr: false });

const PHONE = "(max-width: 767px)";
/** Everything outside the sheet that must not be reachable while it covers a phone screen. */
const BEHIND = "#site-content, body > header, .wa-fab, .as-root, .to-top";

/**
 * "Request Proposal" tab docked to the bottom left edge on every page (WhatsApp and the assistant own the right).
 * Desktop: opens on hover, and stays open once clicked or once the visitor is in the form. Phone: tap for a bottom sheet.
 * The form stays mounted after closing, so half written details are kept.
 */
export function ProposalWidget() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pinned = useRef(false);

  const show = (pin: boolean) => {
    clearTimeout(timer.current);
    if (pin) pinned.current = true;
    setLoaded(true);
    if (!open) track("cta_click", { location: "proposal-tab", via: pin ? "click" : "hover" });
    setOpen(true);
  };

  const close = useCallback(() => {
    clearTimeout(timer.current);
    pinned.current = false;
    if (panelRef.current?.contains(document.activeElement)) tabRef.current?.focus({ preventScroll: true });
    setOpen(false);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);

    let release = () => {};
    if (window.matchMedia(PHONE).matches) {
      const behind = document.querySelectorAll(BEHIND);
      behind.forEach((el) => el.setAttribute("inert", ""));
      document.documentElement.style.overflow = "hidden";
      release = () => {
        behind.forEach((el) => el.removeAttribute("inert"));
        document.documentElement.style.overflow = "";
      };
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      release();
    };
  }, [open, close]);

  return (
    <div
      ref={rootRef}
      className={cn("pr-root", open && "is-open")}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse" || window.matchMedia(PHONE).matches) return;
        void loadForm();
        clearTimeout(timer.current);
        // A short pause, so passing over the tab does not throw the form open.
        if (!open) timer.current = setTimeout(() => show(false), 140);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          if (!pinned.current && !panelRef.current?.contains(document.activeElement)) close();
        }, 380);
      }}
    >
      <div className="pr-scrim" aria-hidden="true" onClick={close} />
      <div ref={panelRef} id="proposal-panel" role="dialog" aria-labelledby="proposal-title" className="pr-panel" inert={!open}>
        <div className="pr-head">
          <div>
            <h2 id="proposal-title" className="pr-title">Request a proposal</h2>
            <p className="mt-1 text-[0.92rem] text-muted">Tell us what you need. We reply within one business day.</p>
          </div>
          <button ref={closeRef} type="button" onClick={close} aria-label="Close proposal form" className="pr-close">
            <CloseIcon size={20} />
          </button>
        </div>
        <div className="pr-body">{loaded && <ProposalForm onClose={close} />}</div>
      </div>
      <button
        ref={tabRef}
        type="button"
        className="pr-tab"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="proposal-panel"
        onFocus={() => void loadForm()}
        onClick={() => {
          show(true);
          // The panel is inert until it has rendered open.
          requestAnimationFrame(() => requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true })));
        }}
      >
        Request Proposal
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="pr-tab-icon"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4" /></svg>
      </button>
    </div>
  );
}
