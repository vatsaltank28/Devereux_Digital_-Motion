"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { CloseIcon } from "@/components/ui/Icons";
import { AssistantRobot } from "./AssistantRobot";
import type { Mood } from "./AssistantPanel";

// The answers and chat window load only when a visitor reaches for the assistant.
const loadPanel = () => import("./AssistantPanel");
const AssistantPanel = dynamic(() => loadPanel().then((m) => m.AssistantPanel), { ssr: false });

interface Bubble {
  text: string;
  /** Asked automatically when the bubble is tapped. */
  ask?: string;
}

const CONSENT_KEY = "dd-cookie-consent";
const BUBBLE_MS = 12000;

function greetingFor(path: string): Bubble {
  if (document.title.startsWith("Page not found")) return { text: "I am sorry, this page could not be found. May I help you find the right one?", ask: "Help me find a page" };
  if (path.startsWith("/services/")) return { text: "Welcome! Do you have a question about this service or its pricing?" };
  if (path === "/contact") return { text: "Welcome! May I help you with your enquiry?" };
  if (path.startsWith("/work")) return { text: "Welcome! Would you like help exploring our work?" };
  return { text: "Welcome to Devereux Digitals! How may we help you today?" };
}

/** Shows a message at most once per visit. */
function firstTime(key: string): boolean {
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
  } catch {}
  return true;
}

function hasConsentChoice(): boolean {
  try {
    return Boolean(localStorage.getItem(CONSENT_KEY)?.startsWith("{"));
  } catch {
    return true;
  }
}

/** Floating assistant above the WhatsApp button: an attentive robot, a short greeting and the chat window. */
export function Assistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [mood, setMood] = useState<Mood>("idle");
  const [ask, setAsk] = useState<{ text: string; n: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);

  const openPanel = (question?: string) => {
    setLoaded(true);
    setOpen(true);
    setBubble(null);
    if (question) setAsk((a) => ({ text: question, n: (a?.n ?? 0) + 1 }));
    firstTime("dd-assistant-greeted");
    track("assistant_open", { page: pathname });
  };

  const close = useCallback(() => {
    setOpen(false);
    setMood("idle");
    fabRef.current?.focus({ preventScroll: true });
  }, []);

  // Greeting: once per visit, and never on top of the cookie notice.
  const greet = useEffectEvent(() => {
    if (!open && firstTime("dd-assistant-greeted")) setBubble(greetingFor(pathname));
  });
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = (delay: number) => {
      timer = setTimeout(() => greet(), delay);
    };
    const afterConsent = () => start(900);
    if (hasConsentChoice()) start(1800);
    else window.addEventListener("devereux:consent", afterConsent, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("devereux:consent", afterConsent);
    };
  }, []);

  // Offer help when the enquiry form reports a problem.
  const offerFormHelp = useEffectEvent(() => {
    if (!open && firstTime("dd-assistant-form")) setBubble({ text: "It looks like the form needs attention. May I help?", ask: "The form is not working" });
  });
  useEffect(() => {
    const onTrack = (e: Event) => {
      if ((e as CustomEvent<{ event?: string }>).detail?.event === "contact_form_error") offerFormHelp();
    };
    window.addEventListener("devereux:track", onTrack);
    return () => window.removeEventListener("devereux:track", onTrack);
  }, []);

  useEffect(() => {
    if (!bubble) return;
    const t = setTimeout(() => setBubble(null), BUBBLE_MS);
    // It gives way as soon as the visitor moves on, so it never sits over what they are reading.
    const from = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - from) > 120) setBubble(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
    };
  }, [bubble]);

  // Eyes and head follow the cursor, finger and scroll. Writes CSS variables only, at most once per frame.
  useEffect(() => {
    const root = rootRef.current;
    const fab = fabRef.current;
    if (!root || !fab || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let rest: ReturnType<typeof setTimeout> | undefined;
    let x = 0;
    let y = 0;
    let lastScroll = window.scrollY;
    const paint = () => {
      frame = 0;
      root.style.setProperty("--look-x", x.toFixed(2));
      root.style.setProperty("--look-y", y.toFixed(2));
    };
    const look = (nx: number, ny: number, holdMs: number) => {
      x = nx;
      y = ny;
      if (!frame) frame = requestAnimationFrame(paint);
      clearTimeout(rest);
      rest = setTimeout(() => {
        x = 0;
        y = 0;
        if (!frame) frame = requestAnimationFrame(paint);
      }, holdMs);
    };
    const lookAt = (e: PointerEvent) => {
      const r = fab.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / 160);
      look((dx / d) * reach, (dy / d) * reach, 3000);
    };
    const blink = (e: PointerEvent) => {
      lookAt(e);
      root.querySelectorAll(".rb-eyes").forEach((el) => el.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(.1)" }, { transform: "scaleY(1)" }], { duration: 190, easing: "ease-in-out" }));
      // A little hop when something on the page is used.
      if ((e.target as Element | null)?.closest?.("a, button, label, summary")) {
        fab.querySelector(".rb")?.animate([{ translate: "0 0" }, { translate: "0 -5px" }, { translate: "0 0" }], { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    };
    const onScroll = () => {
      const delta = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      if (Math.abs(delta) > 2) look(x * 0.6, Math.max(-1, Math.min(1, delta / 30)), 500);
    };
    document.addEventListener("pointermove", lookAt, { passive: true });
    document.addEventListener("pointerdown", blink, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("pointermove", lookAt);
      document.removeEventListener("pointerdown", blink);
      window.removeEventListener("scroll", onScroll);
      clearTimeout(rest);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={rootRef} className="as-root" data-mood={mood} data-greeting={Boolean(bubble)}>
      {loaded && <AssistantPanel open={open} onClose={close} onMood={setMood} ask={ask} />}

      <div className="as-bubble-slot" role="status">
        {bubble && (
          <div className="as-bubble">
            <button type="button" className="as-bubble-text" onClick={() => openPanel(bubble.ask)}>
              {bubble.text}
            </button>
            <button type="button" className="as-bubble-close" aria-label="Dismiss message" onClick={() => setBubble(null)}>
              <CloseIcon size={13} />
            </button>
          </div>
        )}
      </div>

      <button
        ref={fabRef}
        type="button"
        className="as-fab"
        aria-label={open ? "Close the Devereux assistant" : "Open the Devereux assistant"}
        aria-expanded={open}
        aria-controls={loaded ? "assistant-panel" : undefined}
        onPointerEnter={() => void loadPanel()}
        onFocus={() => void loadPanel()}
        onClick={() => (open ? close() : openPanel())}
      >
        <AssistantRobot />
      </button>
    </div>
  );
}
