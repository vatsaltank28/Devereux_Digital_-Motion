"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { dialCodes } from "@/data/dialCodes";
import { track } from "@/lib/analytics";
import { AUDIT_FORM, auditBudgets, auditErrors, auditServices, type AuditErrors, type AuditField } from "@/lib/audit-schema";
import { site } from "@/lib/site";
import { AlertIcon, CheckIcon, CloseIcon } from "@/components/ui/Icons";
import { LogoMark } from "@/components/visuals/LogoMark";

const EMPTY = { service: "", name: "", email: "", website: "", budget: "" };
const ORDER: AuditField[] = ["service", "name", "email", "website", "budget", "phone"];

/**
 * Free audit request form in a native modal <dialog> (focus trap, Escape and inert page come from the browser).
 * Delivery matches ProjectEnquiryForm: Netlify Forms first (public/__forms.html), then /api/enquiry.
 */
export function AuditDialog({ requestId, location }: { requestId: number; location: string }) {
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);
  const countries = useMemo(() => dialCodes(), []);
  const [values, setValues] = useState(EMPTY);
  const [iso, setIso] = useState("US");
  const [number, setNumber] = useState("");
  const [errors, setErrors] = useState<AuditErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "delivered" | "error">("idle");
  const [serverError, setServerError] = useState("");

  const country = countries.find((c) => c.iso === iso)!;
  // A number typed with its own country code wins over the selected one.
  const phone = number.trim().startsWith("+") ? number.trim() : number.trim() ? `${country.dial} ${number.trim()}` : "";

  useEffect(() => {
    openedAt.current = Date.now();
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, [requestId]);

  useEffect(() => {
    if (status === "delivered") successRef.current?.focus();
  }, [status]);

  const close = () => dialogRef.current?.close();
  const onClosed = () => {
    if (window.location.hash === "#book-audit") history.replaceState(history.state, "", window.location.pathname + window.location.search);
    // Unsent details stay in place if the visitor reopens the form; a sent request starts fresh.
    if (status === "delivered") {
      setValues(EMPTY);
      setNumber("");
      setStatus("idle");
    }
  };

  const id = (name: string) => `${uid}-${name}`;
  const set = (name: AuditField, value: string) => {
    if (name === "phone") setNumber(value);
    else setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const found = auditErrors({ ...values, phone });
    setErrors(found);
    const first = ORDER.find((f) => found[f]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      track("contact_form_error", { form: AUDIT_FORM, fields: Object.keys(found).join(",") });
      return;
    }
    const body = new FormData(e.currentTarget);
    setStatus("sending");
    setServerError("");
    const done = (method: string) => {
      track("contact_form_submit", { form: AUDIT_FORM, method, location });
      setStatus("delivered");
    };
    try {
      const res = await fetch("/__forms.html", { method: "POST", body });
      if (res.ok) return done("netlify");
      body.set("startedAt", String(openedAt.current));
      const api = await fetch("/api/enquiry", { method: "POST", body });
      const reply = (await api.json().catch(() => null)) as { delivered?: boolean; message?: string } | null;
      if (api.ok && reply?.delivered) return done("api");
      track("contact_form_error", { form: AUDIT_FORM, fields: "submission" });
      setStatus("error");
      setServerError(reply?.message ?? "We couldn’t send your request just now. Please try again shortly.");
    } catch {
      setStatus("error");
      setServerError("We couldn’t reach our server. Check your connection and try again. Your details are still in the form.");
    }
  };

  const aria = (name: AuditField) => ({
    id: id(name),
    "data-field": name,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? id(`${name}-error`) : undefined,
  });
  const error = (name: AuditField): ReactNode =>
    errors[name] ? (
      <p id={id(`${name}-error`)} className="field-error field-error-in">
        <AlertIcon size={16} className="mt-0.5 shrink-0" />
        <span>{errors[name]}</span>
      </p>
    ) : null;
  const text = (name: "name" | "email" | "website", label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="field">
      <label htmlFor={id(name)} className="sr-only">{label}</label>
      <input {...aria(name)} name={name} value={values[name]} onChange={(e) => set(name, e.target.value)} placeholder={label} className="field-input" {...props} />
      {error(name)}
    </div>
  );

  return (
    <dialog
      ref={dialogRef}
      className="audit-dialog"
      aria-labelledby={id("title")}
      onClose={onClosed}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="audit-panel">
        <button type="button" onClick={close} aria-label="Close" className="audit-close">
          <CloseIcon size={20} />
        </button>
        <div className="flex items-center justify-center gap-2.5">
          <LogoMark animateOnMount={false} size={28} />
          <span className="font-display font-semibold tracking-tight">{site.name}</span>
        </div>

        {status === "delivered" ? (
          <div ref={successRef} tabIndex={-1} role="status" className="py-8 text-center outline-none">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-success)_18%,transparent)] text-success">
              <CheckIcon size={24} />
            </span>
            <h2 id={id("title")} className="t-h3 mt-5">Your request has been received.</h2>
            <p className="mx-auto mt-3 max-w-[24rem] text-muted">
              Thank you. We’ll contact you within one business day to arrange your free 15-minute audit and strategy call.
            </p>
            <button type="button" onClick={close} className="btn btn-secondary mt-7">Close</button>
          </div>
        ) : (
          <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={status === "sending"}>
            <h2 id={id("title")} className="audit-title">Book a free audit &amp; strategy call</h2>
            <p className="mx-auto mt-2 max-w-[24rem] text-center text-muted">15 minutes on what’s working, what isn’t and what to do next.</p>

            <input type="hidden" name="form-name" value={AUDIT_FORM} />
            <input type="hidden" name="subject" value="New free audit call request" />
            <input type="hidden" name="phone" value={phone} />
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Leave this empty <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" defaultValue="" />
              </label>
            </div>

            <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-3">
              <div className="field">
                <label htmlFor={id("service")} className="audit-label">What do you need help with?</label>
                <select {...aria("service")} name="service" value={values.service} onChange={(e) => set("service", e.target.value)} className="field-input audit-select">
                  <option value="">Select a service</option>
                  {auditServices.map((s) => <option key={s}>{s}</option>)}
                </select>
                {error("service")}
              </div>
              {text("name", "Full name", { type: "text", autoComplete: "name" })}
              {text("email", "Email", { type: "email", inputMode: "email", autoComplete: "email" })}
              {text("website", "Website URL (optional)", { type: "text", inputMode: "url", autoComplete: "url" })}
              <div className="field">
                <label htmlFor={id("budget")} className="sr-only">Monthly marketing budget (optional)</label>
                <select {...aria("budget")} name="budget" value={values.budget} onChange={(e) => set("budget", e.target.value)} data-empty={!values.budget} className="field-input audit-select">
                  <option value="">Monthly marketing budget</option>
                  {auditBudgets.map((b) => <option key={b}>{b}</option>)}
                </select>
                {error("budget")}
              </div>
              <div className="field">
                <div className="audit-phone" data-invalid={Boolean(errors.phone)}>
                  <span className="audit-dial">
                    <span aria-hidden="true">{country.flag} {country.dial}</span>
                    {/* Unnamed on purpose: the hidden "phone" field carries the full number. */}
                    <select aria-label="Country code" autoComplete="off" value={iso} onChange={(e) => setIso(e.target.value)}>
                      {countries.map((c) => <option key={c.iso} value={c.iso}>{c.flag} {c.name} ({c.dial})</option>)}
                    </select>
                  </span>
                  <label htmlFor={id("phone")} className="sr-only">Phone number</label>
                  <input {...aria("phone")} type="tel" inputMode="tel" autoComplete="tel-national" value={number} onChange={(e) => set("phone", e.target.value)} placeholder="Phone number" />
                </div>
                {error("phone")}
              </div>
            </div>

            {status === "error" && (
              <div role="alert" className="mt-4 flex gap-3 rounded-xl border border-danger/50 bg-danger/10 p-4 text-[0.95rem]">
                <AlertIcon className="mt-0.5 shrink-0 text-danger" />
                <p>
                  {serverError} You can also email us at{" "}
                  <a href={`mailto:${site.contact.email}`} className="text-ink underline underline-offset-4">{site.contact.email}</a>.
                </p>
              </div>
            )}

            <button type="submit" disabled={status === "sending"} className="btn btn-primary audit-submit">
              {status === "sending" ? "Sending…" : "Book a call"}
            </button>
            <p className="mt-3 text-center text-sm text-muted">
              By clicking the button above, you agree to be contacted by phone, WhatsApp or email about this request. See our{" "}
              <Link href="/privacy" onClick={close} className="text-ink underline underline-offset-4">Privacy Policy</Link>.
            </p>
          </form>
        )}
      </div>
    </dialog>
  );
}
