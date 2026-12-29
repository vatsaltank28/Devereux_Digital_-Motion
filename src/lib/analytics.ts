/**
 * Privacy-conscious analytics hook (PRD §3.2).
 *
 * Google Analytics 4 receives page views only. Its gtag.js tag ignores these events, because it reads calls to `gtag()` and
 * not plain objects (connecting them needs approval). Events are pushed to
 * `window.dataLayer` (the format Google Tag Manager reads) and dispatched as a
 * DOM `CustomEvent` so any approved provider can subscribe later.
 *
 * Rules: never pass form field VALUES; slugs, locations and field NAMES only.
 */
export type AnalyticsEvent =
  | "service_card_click"
  | "cta_click"
  | "contact_form_submit"
  | "contact_form_error"
  | "case_study_open"
  | "portfolio_filter"
  | "project_click"
  | "live_project_click"
  | "pricing_interaction"
  | "contact_form_start"
  | "email_click"
  | "phone_click"
  | "whatsapp_click"
  | "assistant_open"
  | "assistant_topic"
  | "studio_start"
  | "studio_step"
  | "studio_example"
  | "demo_start"
  | "demo_complete"
  | "planner_use";

type Props = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function track(event: AnalyticsEvent, props: Props = {}): void {
  if (typeof window === "undefined") return;
  window.dataLayer?.push({ event, ...props });
  window.dispatchEvent(new CustomEvent("devereux:track", { detail: { event, ...props } }));
}
