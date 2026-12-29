/**
 * Marketing Studio: the profile and the rules that turn it into a preview.
 * Plain functions with fixed rules. Nothing here predicts results or calls a service.
 */
import { businesses, customBusiness, fundings, goalsFor, objectives, type Business, type Funding, type Model, type ObjectiveId } from "./businesses";
import { creatives, customCreative, type Creative } from "./creative";

export type ChannelId = "organic" | "meta" | "google" | "tiktok" | "seo" | "content" | "email" | "influencer" | "leads" | "retargeting" | "community" | "cro";

export interface Profile {
  /** Business id, "custom", or "" before one is chosen. */
  business: string;
  customText: string;
  customModel: Model | "";
  goal: ObjectiveId | "";
  offer: string;
  funding: Funding | "";
  /* Everything below is optional. */
  name: string;
  audience: string;
  places: string;
  website: "" | "Yes" | "Being built" | "No";
  /** Answers to the questions that belong to the business type. */
  answers: Record<string, string | string[]>;
}

export const emptyProfile: Profile = { business: "", customText: "", customModel: "", goal: "", offer: "", funding: "", name: "", audience: "", places: "", website: "", answers: {} };

export const businessOf = (p: Profile): Business | undefined =>
  p.business === "custom" ? (p.customModel ? customBusiness(p.customModel, p.customText.trim() || "Your business") : undefined) : businesses.find((x) => x.id === p.business);

/** Changing the business keeps the general answers, drops the ones that belonged to the old type and keeps the goal only if it still applies. */
export function switchBusiness(p: Profile, business: string, customModel = p.customModel): Profile {
  const next = { ...p, business, customModel };
  const biz = businessOf(next);
  const keep = new Set(biz?.questions.map((q) => q.id));
  const goals = biz ? goalsFor[biz.model] : [];
  return { ...next, goal: goals.includes(p.goal as ObjectiveId) ? p.goal : (goals[0] ?? ""), answers: Object.fromEntries(Object.entries(p.answers).filter(([k]) => keep.has(k))) };
}

/** Online shops answer this in "Do you have an online store?", so they are not asked twice. */
export const websiteOf = (p: Profile) => (typeof p.answers.hasStore === "string" ? (p.answers.hasStore as Profile["website"]) : p.website);
const answered = (p: Profile, id: string, value: string) => p.answers[id] === value;
export const nameOf = (p: Profile) => p.name.trim() || "Your business";

/* ── Steps ── */

export const steps = [
  { id: "business", label: "Business" },
  { id: "details", label: "Offer" },
  { id: "preview", label: "Preview" },
  { id: "example", label: "Example" },
  { id: "next", label: "Next step" },
] as const;
export type StepId = (typeof steps)[number]["id"];

/** Field name → message. Empty when the step can be left. */
export function problems(step: StepId, p: Profile): Record<string, string> {
  const e: Record<string, string> = {};
  if (step === "business") {
    if (!p.business) e.business = "Choose the closest match to continue.";
    if (p.business === "custom") {
      if (p.customText.trim().length < 3) e.customText = "Describe your business in a few words.";
      if (!p.customModel) e.customModel = "Choose how people buy from you.";
    }
    if (businessOf(p) && !p.goal) e.goal = "Choose the goal that matters most.";
  }
  if (step === "details") {
    if (p.offer.trim().length < 3) e.offer = "Say what you sell or offer, in a few words.";
    const price = p.answers.avgPrice;
    if (typeof price === "string" && price.trim() && !(Number(price.replace(/,/g, "")) > 0)) e.avgPrice = "Enter a number, like 45.";
  }
  return e;
}

/** First step that still needs an answer before `target` can be shown. */
export const firstGap = (p: Profile, target: StepId): StepId => {
  for (const s of steps) {
    if (s.id === target) break;
    if (Object.keys(problems(s.id, p)).length) return s.id;
  }
  return target;
};

/* ── Channels ── */

export interface Channel {
  id: ChannelId;
  name: string;
  /** File in /public/tools. */
  logo?: string;
  paid: boolean;
  /** 0 finds people, 1 and 2 help them act, 3 brings them back. */
  stage: 0 | 1 | 2 | 3;
  service: string;
  /** Shown for the one channel that opens fully. */
  first: string;
  /** How the example looks. Channels without one are listed but not used as the example. */
  format?: "post" | "search" | "clip" | "story";
}

const list: Channel[] = [
  { id: "google", name: "Google advertising", logo: "googleads.svg", paid: true, stage: 0, service: "paid-advertising", format: "search", first: "List the searches that show someone is ready to buy, and block the ones that do not." },
  { id: "meta", name: "Meta advertising", logo: "meta.svg", paid: true, stage: 0, service: "paid-advertising", format: "post", first: "Set up conversion tracking, then test a few clearly different ads." },
  { id: "tiktok", name: "TikTok advertising", logo: "tiktok.svg", paid: true, stage: 0, service: "paid-advertising", format: "clip", first: "Film three short clips on a phone, each with a different opening line." },
  { id: "organic", name: "Organic social media", logo: "instagram.svg", paid: false, stage: 0, service: "digital-marketing", format: "post", first: "Pick one or two platforms and plan two weeks of posts." },
  { id: "seo", name: "SEO", logo: "googlesearchconsole.svg", paid: false, stage: 0, service: "digital-marketing", format: "search", first: "Write one strong page for each thing you want to be found for." },
  { id: "influencer", name: "Influencer marketing", paid: false, stage: 0, service: "digital-marketing", first: "Shortlist ten small creators whose followers match your customers." },
  { id: "content", name: "Content marketing", paid: false, stage: 1, service: "digital-marketing", format: "search", first: "Answer the five questions customers ask most." },
  { id: "cro", name: "Conversion optimization", logo: "googleanalytics.svg", paid: false, stage: 2, service: "web-design-development", first: "Find the page where most people leave and fix that one first." },
  { id: "leads", name: "Lead generation", logo: "hubspot.svg", paid: false, stage: 2, service: "digital-marketing", first: "Agree what a good enquiry looks like and who replies to it." },
  { id: "retargeting", name: "Retargeting", logo: "meta.svg", paid: true, stage: 2, service: "paid-advertising", first: "Add tracking with a proper consent banner, so an audience can build." },
  { id: "email", name: "Email marketing", logo: "mailchimp.png", paid: false, stage: 3, service: "digital-marketing", first: "Write a welcome email and one reminder that sends by itself." },
  { id: "community", name: "Community marketing", paid: false, stage: 3, service: "digital-marketing", format: "story", first: "Set one regular weekly event before inviting anyone." },
];
export const channels = Object.fromEntries(list.map((c) => [c.id, c])) as Record<ChannelId, Channel>;

/** Starting fit of each channel for each way of buying, 0 to 5. */
const FIT: Record<Model, Partial<Record<ChannelId, number>>> = {
  booking: { google: 5, meta: 4, organic: 4, seo: 4, email: 2, leads: 2, cro: 2, tiktok: 1, influencer: 1, content: 1, retargeting: 1 },
  visit: { organic: 5, seo: 5, meta: 4, google: 3, influencer: 3, tiktok: 2, email: 2, content: 1, community: 1, retargeting: 1 },
  lead: { google: 5, leads: 5, seo: 4, email: 3, content: 3, meta: 3, retargeting: 2, cro: 2, organic: 2 },
  store: { meta: 5, google: 4, email: 4, retargeting: 4, tiktok: 3, influencer: 3, organic: 3, seo: 3, cro: 3, content: 2, community: 1 },
  signup: { google: 4, content: 4, seo: 4, email: 4, cro: 4, meta: 3, retargeting: 3, leads: 2, organic: 2, community: 2, tiktok: 1, influencer: 1 },
  join: { community: 5, organic: 4, tiktok: 4, influencer: 3, content: 3, meta: 2, email: 1, seo: 1 },
  audience: { organic: 5, content: 5, tiktok: 3, influencer: 3, community: 3, email: 3, seo: 2, meta: 2 },
};
const GOAL: Record<ObjectiveId, Partial<Record<ChannelId, number>>> = {
  customers: { google: 1, meta: 1 },
  enquiries: { leads: 3, google: 1, cro: 1 },
  sales: { google: 1, meta: 1, retargeting: 1, cro: 1 },
  bookings: { google: 2, meta: 1, leads: 1 },
  social: { organic: 3, tiktok: 1, influencer: 1, content: 1 },
  awareness: { tiktok: 2, influencer: 2, meta: 1, organic: 1 },
  traffic: { seo: 3, content: 2, google: 1 },
  subscriptions: { email: 2, cro: 2, content: 1, retargeting: 1 },
  repeat: { email: 4, organic: 1, community: 1 },
  community: { community: 5, organic: 1 },
  retention: { email: 4, community: 2 },
};

/** No advertising money: paid channels are left out completely. */
export const organicOnly = (p: Profile) => p.funding === "none" || p.funding === "organic";

function score(p: Profile, model: Model, id: ChannelId): number {
  let n = (FIT[model][id] ?? 0) + (p.goal ? (GOAL[p.goal][id] ?? 0) * 1.6 : 0);
  if (channels[id].paid && p.funding === "paid") n += 2;
  if (id === "community" && answered(p, "focus", "More active members")) n += 1;
  return n;
}

/**
 * The channels worth starting with. The first one is the example: it is where a customer meets the business, so it is
 * always a channel that can be shown.
 */
export function chosenChannels(p: Profile): ChannelId[] {
  const biz = businessOf(p);
  if (!biz) return [];
  const noSite = websiteOf(p) === "No";
  const can = (id: ChannelId) => !(channels[id].paid && organicOnly(p)) && !(noSite && (id === "retargeting" || id === "cro"));
  const ranked = list.map((c) => ({ id: c.id, n: score(p, biz.model, c.id) })).filter((c) => can(c.id)).sort((a, z) => z.n - a.n);
  // One budget split across several platforms learns slowly, so paid channels are kept to a few.
  const maxPaid = p.funding === "paid" || p.funding === "both" ? 2 : 1;
  const lead = ranked.find((c) => channels[c.id].format)!.id;
  const picked: ChannelId[] = [lead];
  let paid = channels[lead].paid ? 1 : 0;
  for (const { id, n } of ranked) {
    if (picked.length === 4) break;
    if (picked.includes(id) || (n < 4 && picked.length >= 2)) continue;
    if (channels[id].paid && paid === maxPaid) continue;
    if (id === "retargeting" && !paid) continue;
    picked.push(id);
    if (channels[id].paid) paid++;
  }
  return picked;
}

const ACT: Record<Model, string> = { booking: "book", visit: "visit", lead: "get in touch", store: "buy", signup: "sign up", join: "join", audience: "follow" };

/* ── Journey, sample ad and example ── */

export const journeys: Record<Model, [string, string, string, string]> = {
  booking: ["Sees you", "Checks your services", "Books a time", "Comes back"],
  visit: ["Finds you nearby", "Looks at photos and prices", "Visits", "Becomes a regular"],
  lead: ["Looks for help", "Reads your page", "Sends an enquiry", "Becomes a client"],
  store: ["Sees the product", "Opens the product page", "Buys", "Orders again"],
  signup: ["Discovers you", "Reads the page", "Signs up", "Stays subscribed"],
  join: ["Sees a clip", "Opens the invite", "Joins", "Takes part"],
  audience: ["Sees a post", "Opens your profile", "Follows", "Keeps coming back"],
};

export function adFor(p: Profile, biz: Business) {
  const trial = answered(p, "freeTrial", "Yes") ? "Start free trial" : "Sign up";
  const cta: Record<Model, string> = { booking: "Book now", visit: "Get directions", lead: "Get in touch", store: "Shop now", signup: trial, join: "Join us", audience: "Follow" };
  return { hook: biz.hook, body: p.offer.trim() || biz.offer, cta: cta[biz.model], place: p.places.trim() };
}

export const creativeOf = (p: Profile): Creative => creatives[p.business] ?? customCreative(p.offer);

/** How the example is shown: creators get a clip and communities a story, whichever social channel leads. */
export function formatOf(id: ChannelId, model: Model): NonNullable<Channel["format"]> {
  const f = channels[id].format ?? "post";
  if (f === "search") return id === "content" && model === "audience" ? "clip" : id === "content" && model === "join" ? "story" : "search";
  return model === "audience" ? "clip" : model === "join" ? "story" : f;
}

/** Two or three sentences on how the chosen channels work together. */
export function approach(p: Profile, biz: Business): string {
  const picked = chosenChannels(p).map((id) => channels[id]);
  const names = (cs: Channel[]) => cs.map((c) => (["SEO", "Meta advertising", "Google advertising", "TikTok advertising"].includes(c.name) ? c.name : c.name.toLowerCase())).join(", ").replace(/, ([^,]*)$/, " and $1");
  const find = picked.filter((c) => c.stage === 0);
  const act = picked.filter((c) => c.stage === 1 || c.stage === 2);
  const stay = picked.filter((c) => c.stage === 3);
  return [
    find.length ? `Start with ${names(find)} so the right people find you.` : "Start with the people who already know you.",
    act.length ? `Use ${names(act)} to help them ${ACT[biz.model]}.` : `Send them to one clear page where they can ${ACT[biz.model]}.`,
    stay.length ? `Then ${names(stay)} ${stay.length > 1 ? "give" : "gives"} them a reason to return.` : "",
  ].filter(Boolean).join(" ");
}

/** Services that cover the preview, most relevant first. */
export function servicesFor(p: Profile): string[] {
  const store = businessOf(p)?.model === "store";
  const out = new Set(chosenChannels(p).map((id) => (id === "cro" && store ? "ecommerce-solutions" : channels[id].service)));
  const site = websiteOf(p);
  if (site === "No" || site === "Being built") out.add(store ? "ecommerce-solutions" : "web-design-development");
  return [...out];
}

/** Plain text version of the answers for the enquiry form. The visitor adds and edits it there. */
export function brief(p: Profile): string {
  const biz = businessOf(p);
  if (!biz) return "";
  const line = (label: string, v?: string) => (v?.trim() ? `${label}: ${v.trim()}` : "");
  return [
    "From the Marketing Studio",
    line("Business", [p.name.trim(), biz.label].filter(Boolean).join(", ")),
    line("What we offer", p.offer),
    line("Main goal", objectives.find((o) => o.id === p.goal)?.label),
    line("Marketing budget", fundings.find((x) => x.id === p.funding)?.label),
    line("Ideal customers", p.audience),
    line("Area", p.places),
    ...biz.questions.map((q) => line(q.label.replace(/\?$/, ""), [p.answers[q.id] ?? ""].flat().join(", "))),
    line("Website", p.answers.hasStore ? "" : p.website),
    line("Channels", chosenChannels(p).map((c) => channels[c].name).join(", ")),
  ].filter(Boolean).join("\n").slice(0, 3900);
}

export const goalOf = (p: Profile) => objectives.find((o) => o.id === p.goal)?.want ?? "grow";
