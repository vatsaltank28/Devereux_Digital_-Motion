"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from "react";
import { knowledge, serviceFromPath, startersFor } from "@/data/assistant";
import { track } from "@/lib/analytics";
import { createAssistant, type Answer, type AssistantAction, type AssistantLink } from "@/lib/assistant/engine";
import { prefersReducedMotion } from "@/lib/capabilities";
import { site } from "@/lib/site";
import { BookAuditLink } from "@/components/ui/BookAuditLink";
import { ArrowRight, CloseIcon } from "@/components/ui/Icons";
import { AssistantRobot } from "./AssistantRobot";

export type Mood = "idle" | "typing" | "thinking" | "happy";

type Message = { id: number; from: "visitor"; text: string } | ({ id: number; from: "assistant" } & Answer);

const reply = createAssistant(knowledge);

function welcome(path: string): Message {
  const hour = new Date().getHours();
  const time = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return {
    id: 0,
    from: "assistant",
    text: [`${time}, and a warm welcome to Devereux Digitals.`, "I can help you find your way around, answer questions about our services, or assist if something is not working. How may we help you today?"],
    suggestions: startersFor(path),
  };
}

function runAction(action: AssistantAction) {
  // Both controls already exist on the page; the assistant presses them for the visitor.
  if (action === "toggle-theme") document.querySelector<HTMLElement>(".theme-switch")?.click();
  else window.dispatchEvent(new Event("devereux:open-consent"));
}

function AnswerLink({ link, onNavigate }: { link: AssistantLink; onNavigate: () => void }) {
  const inner = (
    <>
      {link.label}
      <ArrowRight size={14} />
    </>
  );
  if (link.href === site.auditHref) {
    return <BookAuditLink className="as-link" location="assistant" onClick={onNavigate}>{inner}</BookAuditLink>;
  }
  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} className="as-link" onClick={onNavigate}>
        {inner}
      </Link>
    );
  }
  const web = link.href.startsWith("http");
  return (
    <a href={link.href} className="as-link" {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {inner}
    </a>
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
  onMood: (mood: Mood) => void;
  /** A question to ask on the visitor's behalf (from a speech bubble). `n` changes on every request. */
  ask: { text: string; n: number } | null;
}

export function AssistantPanel({ open, onClose, onMood, ask }: Props) {
  const pathname = usePathname();
  const [messages, setMessages] = useState<Message[]>(() => [welcome(pathname)]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const discussed = useRef<{ service?: string; path: string }>({ path: pathname });

  const send = (text: string) => {
    const question = text.trim();
    if (!question || thinking) return;
    // On a service page that service is assumed, unless another one came up in the chat since arriving.
    const last = discussed.current;
    const service = (last.path === pathname ? last.service : undefined) ?? serviceFromPath(pathname) ?? last.service;
    const { topic, service: about, ...answer } = reply(question, { service });
    discussed.current = { service: about ?? service, path: pathname };
    track("assistant_topic", { topic });

    setMessages((m) => [...m, { id: nextId.current++, from: "visitor", text: question }]);
    setDraft("");
    setThinking(true);
    onMood("thinking");
    timers.current.push(
      setTimeout(
        () => {
          setMessages((m) => [...m, { id: nextId.current++, from: "assistant", ...answer }]);
          setThinking(false);
          onMood("happy");
          timers.current.push(setTimeout(() => onMood("idle"), 1600));
        },
        prefersReducedMotion() ? 150 : 650,
      ),
    );
  };

  const restart = () => {
    discussed.current = { path: pathname };
    setMessages([{ ...welcome(pathname), id: nextId.current++ }]);
    inputRef.current?.focus();
  };

  // On a phone the panel covers the page, so step aside once a page is chosen.
  const onNavigate = () => {
    if (window.matchMedia("(max-width: 767px)").matches) onClose();
  };

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const sendAsked = useEffectEvent((text: string) => send(text));
  useEffect(() => {
    if (!ask) return;
    const t = setTimeout(() => sendAsked(ask.text), 300);
    return () => clearTimeout(t);
  }, [ask]);

  useEffect(() => {
    if (!open) return;
    // Focus the field on desktop only: on touch it would open the keyboard over the welcome message.
    const target = window.matchMedia("(hover: hover) and (pointer: fine)").matches ? inputRef.current : titleRef.current;
    target?.focus({ preventScroll: true });
  }, [open]);

  // Keep the newest exchange in view, starting from the visitor's question when the answer is long.
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const asked = log.querySelectorAll<HTMLElement>(".as-msg.is-visitor");
    const latest = asked[asked.length - 1];
    if (!latest) {
      log.scrollTop = 0;
      return;
    }
    const top = latest.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 12;
    log.scrollTo({ top: Math.min(top, log.scrollHeight), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [messages, thinking]);

  // Lift the panel above the on screen keyboard (iOS does not resize fixed elements for it).
  useEffect(() => {
    const vv = window.visualViewport;
    if (!open || !vv) return;
    const fit = () => panelRef.current?.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))}px`);
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
    };
  }, [open]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  const lastId = messages[messages.length - 1]?.id;

  return (
    <section
      ref={panelRef}
      id="assistant-panel"
      role="dialog"
      aria-modal="false"
      aria-labelledby="assistant-title"
      className="as-panel"
      data-open={open}
      inert={!open}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <header className="as-head">
        <span className="as-avatar">
          <AssistantRobot />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="assistant-title" ref={titleRef} tabIndex={-1} className="as-title">
            Devereux Assistant
          </h2>
          <p className="as-sub">Here to help, at any time</p>
        </div>
        <button type="button" className="as-icon-btn" onClick={restart} aria-label="Start the conversation again" title="Start again">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" />
          </svg>
        </button>
        <button type="button" className="as-icon-btn" onClick={onClose} aria-label="Close assistant" title="Close">
          <CloseIcon size={18} />
        </button>
      </header>

      <div ref={logRef} className="as-log" role="log" aria-live="polite" aria-label="Conversation" tabIndex={0}>
        {messages.map((m) =>
          m.from === "visitor" ? (
            <p key={m.id} className="as-msg is-visitor">
              <span className="sr-only">You asked: </span>
              {m.text}
            </p>
          ) : (
            <div key={m.id} className="as-turn">
              <div className="as-msg">
                {m.text.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
              {(m.links || m.action) && (
                <div className="as-links">
                  {m.action && (
                    <button type="button" className="as-link is-primary" onClick={() => runAction(m.action!.run)}>
                      {m.action.label}
                    </button>
                  )}
                  {m.links?.map((l) => <AnswerLink key={l.label} link={l} onNavigate={onNavigate} />)}
                </div>
              )}
              {/* Only the newest suggestions stay, so old ones do not clutter the conversation. */}
              {m.suggestions && m.id === lastId && (
                <div className="as-chips" role="group" aria-label="Suggested questions">
                  {m.suggestions.map((s) => (
                    <button key={s} type="button" className="as-chip" onClick={() => send(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ),
        )}
        {thinking && (
          <div className="as-msg as-dots" role="status">
            <span className="sr-only">Finding your answer</span>
            <i />
            <i />
            <i />
          </div>
        )}
      </div>

      <form className="as-form" onSubmit={onSubmit}>
        <label htmlFor="assistant-input" className="sr-only">
          Type your question
        </label>
        <input
          ref={inputRef}
          id="assistant-input"
          className="as-input"
          value={draft}
          maxLength={200}
          autoComplete="off"
          enterKeyHint="send"
          placeholder="Type your question"
          onChange={(e) => {
            setDraft(e.target.value);
            onMood(e.target.value ? "typing" : "idle");
          }}
          onBlur={() => !thinking && onMood("idle")}
        />
        <button type="submit" className="as-send" aria-label="Send question" disabled={!draft.trim() || thinking}>
          <ArrowRight size={18} />
        </button>
      </form>
      <p className="as-note">Automated assistant. Your messages stay in this browser.</p>
    </section>
  );
}
