import { getService } from "./services";
import type { Service } from "./types";

/** Which services genuinely work together, and why. Two per service, most useful first. */
const RELATED: Record<string, [slug: string, why: string][]> = {
  "web-design-development": [["digital-marketing", "A new website still needs people to find it."], ["branding-creative-design", "Settle the look before the pages are designed."]],
  "digital-marketing": [["paid-advertising", "Put a budget behind the messages that already work."], ["video-content", "A content plan needs something worth posting."]],
  "paid-advertising": [["web-design-development", "Ads work harder when the page behind the click matches."], ["video-content", "Campaigns need a steady supply of fresh creative."]],
  "ecommerce-solutions": [["paid-advertising", "Bring shoppers to the store once it is ready."], ["ai-business-solutions", "Handle order questions and follow ups automatically."]],
  "video-content": [["digital-marketing", "Plan and publish what you make."], ["paid-advertising", "Turn your strongest clip into an ad."]],
  "ai-business-solutions": [["web-design-development", "Give your agents and automations a site to work from."], ["digital-marketing", "Send more enquiries into the system you automate."]],
  "branding-creative-design": [["web-design-development", "Put the new identity to work on your website."], ["digital-marketing", "Keep the brand consistent in everything you publish."]],
};

export const relatedServices = (slug: string) =>
  (RELATED[slug] ?? []).map(([s, why]) => ({ service: getService(s), why })).filter((r): r is { service: Service; why: string } => Boolean(r.service));
