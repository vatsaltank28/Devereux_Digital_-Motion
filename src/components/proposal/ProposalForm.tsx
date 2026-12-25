"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { PROPOSAL_FIELDS, PROPOSAL_FORM, proposalBudgets, proposalErrors, proposalServices, type ProposalErrors, type ProposalField } from "@/lib/proposal-schema";
import { site } from "@/lib/site";
import { AlertIcon, CheckIcon } from "@/components/ui/Icons";

const EMPTY: Record<ProposalField, string> = { name: "", email: "", phone: "", company: "", service: "", budget: "", message: "" };

/** Delivery matches ProjectEnquiryForm: Netlify Forms first (public/__forms.html), then /api/enquiry. */
export function ProposalForm({ onClose }: { onClose: () => void }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const startedAt = useRef(0);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<ProposalErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "delivered" | "error">("idle");
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (status === "delivered") successRef.current?.focus();
  }, [status]);

  const id = (name: string) => `${uid}-${name}`;

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const found = proposalErrors(values);
    setErrors(found);
    const first = PROPOSAL_FIELDS.find((f) => found[f]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      track("contact_form_error", { form: PROPOSAL_FORM, fields: Object.keys(found).join(",") });
      return;
    }
    const body = new FormData(e.currentTarget);
    setStatus("sending");
    const done = (method: string) => {
      track("contact_form_submit", { form: PROPOSAL_FORM, method });
      setStatus("delivered");
    };
    const fail = (message: string) => {
      setServerError(message);
      setStatus("error");
    };
    try {
      const res = await fetch("/__forms.html", { method: "POST", body });
      if (res.ok) return done("netlify");
      body.set("startedAt", String(startedAt.current));
      const api = await fetch("/api/enquiry", { method: "POST", body });
      const reply = (await api.json().catch(() => null)) as { delivered?: boolean; message?: string } | null;
      if (api.ok && reply?.delivered) return done("api");
      track("contact_form_error", { form: PROPOSAL_FORM, fields: "submission" });
      fail(reply?.message ?? "We couldn’t send your request just now. Please try again shortly.");
    } catch {
      fail("We couldn’t reach our server. Check your connection and try again. Your details are still in the form.");
    }
  };

  const control = (name: ProposalField) => ({
    id: id(name),
    name,
    value: values[name],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
    },
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? id(`${name}-error`) : undefined,
  });
  const field = (name: ProposalField, label: string, input: ReactNode, wide = false) => (
    <div className={wide ? "field pr-wide" : "field"}>
      <label htmlFor={id(name)} className="field-label">{label}</label>
      {input}
      {errors[name] && (
        <p id={id(`${name}-error`)} className="field-error field-error-in">
          <AlertIcon size={16} className="mt-0.5 shrink-0" />
          <span>{errors[name]}</span>
        </p>
      )}
    </div>
  );

  if (status === "delivered") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="py-10 text-center outline-none">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-success)_18%,transparent)] text-success">
          <CheckIcon size={24} />
        </span>
        <p className="t-h3 mt-5">Your request has been received.</p>
        <p className="mx-auto mt-3 max-w-[24rem] text-muted">Thank you. We’ll review the details and reply within one business day.</p>
        <button type="button" onClick={onClose} className="btn btn-secondary mt-7">Close</button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={status === "sending"}>
      <input type="hidden" name="form-name" value={PROPOSAL_FORM} />
      <input type="hidden" name="subject" value="New proposal request" />
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="pr-fields">
        {field("name", "Full name", <input {...control("name")} type="text" autoComplete="name" className="field-input" />)}
        {field("email", "Email", <input {...control("email")} type="email" inputMode="email" autoComplete="email" className="field-input" />)}
        {field("phone", "Phone (optional)", <input {...control("phone")} type="tel" inputMode="tel" autoComplete="tel" className="field-input" />)}
        {field("company", "Company (optional)", <input {...control("company")} type="text" autoComplete="organization" className="field-input" />)}
        {field(
          "service",
          "Service",
          <select {...control("service")} className="field-input pr-select">
            <option value="">Select a service</option>
            {proposalServices.map((s) => <option key={s}>{s}</option>)}
          </select>,
        )}
        {field(
          "budget",
          "Budget (optional)",
          <select {...control("budget")} className="field-input pr-select">
            <option value="">Select a budget</option>
            {proposalBudgets.map((b) => <option key={b}>{b}</option>)}
          </select>,
        )}
        {field("message", "Project details", <textarea {...control("message")} rows={3} className="field-input pr-textarea" />, true)}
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

      <button type="submit" disabled={status === "sending"} className="btn btn-call mt-5 w-full">
        {status === "sending" ? "Sending…" : "Send request"}
      </button>
      <p className="mt-3 text-center text-[0.8rem] text-muted">
        We only use your details to reply to this request. See our{" "}
        <Link href="/privacy" onClick={onClose} className="text-ink underline underline-offset-4">Privacy Policy</Link>.
      </p>
    </form>
  );
}
