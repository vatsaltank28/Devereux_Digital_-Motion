/**
 * Marketing Studio: the profile and the rules that turn it into a strategy.
 * Plain functions with written reasons. Nothing here predicts results or calls a service.
 */
import { assetOptions, budgetLabel, businesses, customBusiness, NO_PLATFORM, objectives, type AssetId, type BudgetTier, type Business, type Currency, type Model, type ObjectiveId } from "./businesses";

export type ChannelId = "organic" | "meta" | "google" | "tiktok" | "seo" | "content" | "email" | "influencer" | "leads" | "retargeting" | "community" | "cro";

export interface Profile {
  /** Business id, "custom", or "" before one is chosen. */
  business: string;
  customText: string;
  customModel: Model | "";
  goals: ObjectiveId[];
  primary: ObjectiveId | "";
  name: string;
  offer: string;
  audience: string;
  reach: "" | "Local area" | "Whole country" | "Several countries";
  places: string;
  website: "" | "Yes" | "Being built" | "No";
  platforms: string[];
  ads: "" | "Yes" | "Before, not now" | "No";
  /** Answers to the questions that belong to the business type. */
  answers: Record<string, string | string[]>;
  currency: Currency;
  budget: BudgetTier | null;
  assets: AssetId[];
  /** null = follow the recommendation. */
  channels: ChannelId[] | null;
}

export const emptyProfile: Profile = {
  business: "", customText: "", customModel: "", goals: [], primary: "", name: "", offer: "", audience: "", reach: "", places: "", website: "", platforms: [], ads: "",
  answers: {}, currency: "USD", budget: null, assets: [], channels: null,
};

export const businessOf = (p: Profile): Business | undefined =>
  p.business === "custom" ? (p.customModel ? customBusiness(p.customModel, p.customText.trim() || "Your business") : undefined) : businesses.find((x) => x.id === p.business);

/** Changing the business keeps the general answers and drops the ones that belonged to the old type. */
export function switchBusiness(p: Profile, business: string): Profile {
  if (business === p.business) return p;
  const keep = new Set(businesses.find((x) => x.id === business)?.questions.map((q) => q.id));
  return { ...p, business, answers: Object.fromEntries(Object.entries(p.answers).filter(([k]) => keep.has(k))), channels: null };
}

/** Online shops answer this in "Do you have an online store?", so they are not asked twice. */
export const websiteOf = (p: Profile) => (typeof p.answers.hasStore === "string" ? (p.answers.hasStore as Profile["website"]) : p.website);
const answered = (p: Profile, id: string, value: string) => p.answers[id] === value;
export const nameOf = (p: Profile) => p.name.trim() || "Your business";

/* ── Steps ── */

export const steps = [
  { id: "business", label: "Business", optional: false },
  { id: "goals", label: "Goals", optional: false },
  { id: "offer", label: "Your offer", optional: false },
  { id: "audience", label: "Audience", optional: true },
  { id: "presence", label: "Online today", optional: true },
  { id: "budget", label: "Budget", optional: true },
  { id: "channels", label: "Channels", optional: false },
  { id: "plan", label: "Your plan", optional: false },
  { id: "campaign", label: "Campaign", optional: false },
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
  }
  if (step === "goals" && !p.goals.length) e.goals = "Choose at least one goal.";
  if (step === "goals" && p.goals.length && !p.primary) e.primary = "Choose the goal that matters most.";
  if (step === "offer") {
    if (p.offer.trim().length < 3) e.offer = "Say what you sell or offer, in a few words.";
    const price = p.answers.avgPrice;
    if (typeof price === "string" && price.trim() && !(Number(price.replace(/,/g, "")) > 0)) e.avgPrice = "Enter a number, like 45.";
  }
  if (step === "channels" && !chosenChannels(p).length) e.channels = "Keep at least one channel.";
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

type Stage = 0 | 1 | 2 | 3;
export interface Channel {
  id: ChannelId;
  name: string;
  /** File in /public/tools. */
  logo?: string;
  paid: boolean;
  stage: Stage;
  service: string;
  what: string;
  cost: string;
  first: string;
}

const list: Channel[] = [
  { id: "google", name: "Google advertising", logo: "googleads.svg", paid: true, stage: 0, service: "paid-advertising", what: "Your ad shows when someone searches for what you sell. You choose the searches and the places.", cost: "Ad spend, paid to Google, plus management.", first: "List the searches that show someone is ready to buy, and block the ones that do not." },
  { id: "meta", name: "Meta advertising", logo: "meta.svg", paid: true, stage: 0, service: "paid-advertising", what: "Ads on Facebook and Instagram, shown to people likely to act on them.", cost: "Ad spend, paid to Meta, plus management and creative.", first: "Set up conversion tracking, then test a few clearly different ads." },
  { id: "tiktok", name: "TikTok advertising", logo: "tiktok.svg", paid: true, stage: 0, service: "paid-advertising", what: "Short vertical video ads that sit between the videos people already watch.", cost: "Ad spend, paid to TikTok, plus a steady supply of new clips.", first: "Film three short clips on a phone, each with a different opening line." },
  { id: "organic", name: "Organic social media", logo: "instagram.svg", paid: false, stage: 0, service: "digital-marketing", what: "Regular posts, stories and replies on the platforms your customers use.", cost: "Time or a monthly content package. No ad spend.", first: "Pick one or two platforms and plan two weeks of posts." },
  { id: "seo", name: "SEO", logo: "googlesearchconsole.svg", paid: false, stage: 0, service: "digital-marketing", what: "Pages and listings that appear in unpaid search results.", cost: "Writing and technical work. No cost per click.", first: "Write one strong page for each thing you want to be found for." },
  { id: "influencer", name: "Influencer marketing", paid: false, stage: 0, service: "digital-marketing", what: "People your audience already trusts show or review what you do.", cost: "Fees or free products, agreed with each person.", first: "Shortlist ten small creators whose followers match your customers." },
  { id: "content", name: "Content marketing", paid: false, stage: 1, service: "digital-marketing", what: "Guides, videos and articles that answer questions before someone buys.", cost: "Writing or production time. No ad spend.", first: "Answer the five questions customers ask most." },
  { id: "cro", name: "Conversion optimization", logo: "googleanalytics.svg", paid: false, stage: 2, service: "web-design-development", what: "Improving pages so more of your current visitors take the next step.", cost: "Design and development time. No ad spend.", first: "Find the page where most people leave and fix that one first." },
  { id: "leads", name: "Lead generation", logo: "hubspot.svg", paid: false, stage: 2, service: "digital-marketing", what: "A clear offer, a short form and quick follow up, so interest becomes a conversation.", cost: "Setup and follow up. Often paired with ads.", first: "Agree what a good enquiry looks like and who replies to it." },
  { id: "retargeting", name: "Retargeting", logo: "meta.svg", paid: true, stage: 2, service: "paid-advertising", what: "Reminder ads for people who visited but did not act.", cost: "A small share of your ad spend.", first: "Add tracking with a proper consent banner, so an audience can build." },
  { id: "email", name: "Email marketing", logo: "mailchimp.png", paid: false, stage: 3, service: "digital-marketing", what: "Welcome messages, reminders and offers to people who agreed to hear from you.", cost: "A sending tool and writing time. No ad spend.", first: "Write a welcome email and one reminder that sends by itself." },
  { id: "community", name: "Community marketing", paid: false, stage: 3, service: "digital-marketing", what: "A place where customers talk to you and each other, with a reason to return.", cost: "Hosting and moderation time.", first: "Set one regular weekly event before inviting anyone." },
];
export const channels = Object.fromEntries(list.map((c) => [c.id, c])) as Record<ChannelId, Channel>;
export const channelOrder = list.map((c) => c.id);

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

const has = (p: Profile, a: AssetId) => p.assets.includes(a);
const goalLabel = (p: Profile) => objectives.find((o) => o.id === p.primary)?.want ?? "grow";

function score(p: Profile, model: Model, id: ChannelId): number {
  let n = FIT[model][id] ?? 0;
  for (const g of p.goals) n += (GOAL[g][id] ?? 0) * (g === p.primary ? 1.6 : 0.7);
  if (id === "email" && has(p, "database")) n += 2;
  if (id === "tiktok") n += has(p, "videos") ? 1.5 : p.platforms.includes("TikTok") ? 0.5 : -0.5;
  if (id === "organic" && has(p, "photos")) n += 0.5;
  if ((id === "cro" || id === "retargeting") && p.ads === "Yes") n += 1.5;
  if (id === "community" && answered(p, "focus", "More active members")) n += 1;
  return n;
}

/** Why a channel cannot be used yet, if something it depends on is missing. */
function blocked(p: Profile, id: ChannelId): string | undefined {
  const site = websiteOf(p);
  if (channels[id].paid && p.budget === 0) return "Needs advertising spend, and you chose none for now.";
  if (id === "retargeting" && site === "No") return "Needs a website or shop first, because it follows up with visitors.";
  if (id === "cro" && site === "No") return "There is no website to improve yet.";
  return undefined;
}

export interface Advice { id: ChannelId; recommended: boolean; why: string }

/** The channels worth starting with, best first, then the rest with the reason they can wait. */
export function advise(p: Profile): Advice[] {
  const biz = businessOf(p);
  if (!biz) return [];
  const ranked = channelOrder.map((id) => ({ id, n: score(p, biz.model, id), stop: blocked(p, id) })).sort((a, z) => z.n - a.n);
  const tier = p.budget ?? -1;
  // Small budgets split across several platforms learn slowly, so they get fewer paid channels.
  const maxPaid = tier <= 1 ? 1 : tier === 2 ? 2 : 3;
  const maxAll = tier >= 3 ? 5 : 4;
  const picked: ChannelId[] = [];
  let paid = 0;
  for (const c of ranked) {
    if (picked.length === maxAll || c.stop || c.n < 4) continue;
    if (channels[c.id].paid && paid === maxPaid) continue;
    if (c.id === "retargeting" && !paid) continue;
    picked.push(c.id);
    if (channels[c.id].paid) paid++;
  }
  // Always at least two places to start.
  for (const c of ranked) if (picked.length < 2 && !c.stop && !picked.includes(c.id) && !channels[c.id].paid) picked.push(c.id);
  return [
    ...picked.map((id) => ({ id, recommended: true, why: reason(p, biz, id) })),
    ...ranked.filter((c) => !picked.includes(c.id)).map((c) => ({ id: c.id, recommended: false, why: c.stop ?? later(p, c.id, c.n >= 4 && channels[c.id].paid && paid >= maxPaid) })),
  ];
}

export const chosenChannels = (p: Profile): ChannelId[] => p.channels ?? advise(p).filter((a) => a.recommended).map((a) => a.id);

const ACT: Record<Model, string> = { booking: "book", visit: "visit", lead: "get in touch", store: "buy", signup: "sign up", join: "join", audience: "follow" };

function reason(p: Profile, biz: Business, id: ChannelId): string {
  const m = biz.model;
  const place = p.places.trim();
  switch (id) {
    case "google": return m === "store" ? "People search for products by name and type. Search and shopping ads meet them while they compare." : `People already search for what you offer${place ? ` in ${place}` : ""}. You pay to appear at the moment they are ready to ${ACT[m]}.`;
    case "meta": return m === "store" ? "Your product is easy to show in a picture or clip, and the ads can lead straight to the product page." : p.reach === "Local area" ? "You can keep ads to people near you, which suits a local budget." : `Good for reaching people who would ${ACT[m]} but are not searching yet.`;
    case "tiktok": return has(p, "videos") ? "You already have video, which is the hardest part of advertising here." : "Your audience discovers things through short video, so a strong clip can travel further than a post.";
    case "organic": return p.platforms.length && !p.platforms.includes(NO_PLATFORM) ? `You are already on ${p.platforms.slice(0, 2).join(" and ")}. A steady plan makes that profile worth visiting before people ${ACT[m]}.` : `People check your profile before they ${ACT[m]}. Regular posts show you are active and what to expect.`;
    case "seo": return m === "visit" || m === "booking" ? "Nearby searches and map listings are how people find places like yours, and those clicks are free." : "Buyers research first. Pages that answer their questions keep bringing visitors without paying per click.";
    case "influencer": return m === "visit" ? "A local creator’s visit shows the place better than an advert can." : "Your audience trusts people they already follow, so a real recommendation carries weight.";
    case "content": return m === "audience" ? "Your content is the product. Planning it around a few themes gives people a reason to follow." : "It explains what you do before anyone has to talk to you, and gives your other channels something to share.";
    case "cro": return p.ads === "Yes" ? "You are already paying for visitors. Improving the page makes that spend work harder." : `Small fixes to the page help more of your visitors ${ACT[m]}, with no extra ad spend.`;
    case "leads": return "Enquiries go cold quickly. A short form and a fast reply matter as much as the advert.";
    case "retargeting": return `Most people do not ${ACT[m]} on the first visit. A reminder brings back the ones who were interested.`;
    case "email": return has(p, "database") ? "You already have people who agreed to hear from you. They are the quickest to reach." : m === "store" ? "Reminders about a forgotten basket and a good reason to reorder cost very little to send." : "It keeps you in touch after the first contact, without paying for each click.";
    case "community": return answered(p, "focus", "More active members") ? "You want members to take part more, and regular events are what bring them back." : "People stay where they know each other. Events and good welcomes turn a join into a habit.";
  }
}

const LATER: Record<ChannelId, string> = {
  google: "More useful once people are searching for what you offer.",
  meta: "Worth testing once your first channels are working.",
  tiktok: "Needs a steady supply of short videos to work well.",
  organic: "Helpful for trust, but slower for your main goal.",
  seo: "A good long term step once the basics are live.",
  influencer: "Easier once you have a clear offer to give creators.",
  content: "Add it when you have time to publish regularly.",
  cro: "Most useful once there is steady traffic to learn from.",
  leads: "Less relevant, because people can act without a conversation first.",
  retargeting: "Add it once enough people visit to form an audience.",
  email: "Start when you have people who agreed to hear from you.",
  community: "Works best once you have loyal customers to bring together.",
};
const later = (p: Profile, id: ChannelId, crowded: boolean) => (crowded ? "A good fit, but splitting this budget further would slow down every campaign." : LATER[id]);

/* ── Journey and sample ad ── */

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

/** The finished demo closest to this way of buying. */
export function closestDemo(model: Model) {
  if (model === "store") return { slug: "aurelle", name: "Aurelle", what: "an online beauty shop" };
  if (model === "signup") return { slug: "nexora", name: "Nexora", what: "a software company" };
  if (model === "join" || model === "audience") return { slug: "vortex-hub", name: "Vortex Hub", what: "a gaming community" };
  return { slug: "stratford-consulting", name: "Stratford Consulting", what: "a business that wins customers through search and enquiries" };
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

/** Services that cover the plan, most relevant first, each with the reason it is listed. */
export function servicesFor(p: Profile): { slug: string; why: string }[] {
  const out = new Map<string, string[]>();
  const add = (slug: string, why: string) => out.set(slug, [...(out.get(slug) ?? []), why]);
  const store = businessOf(p)?.model === "store";
  for (const id of chosenChannels(p)) add(id === "cro" && store ? "ecommerce-solutions" : channels[id].service, channels[id].name);
  const site = websiteOf(p);
  if (site === "No" || site === "Being built") add(store ? "ecommerce-solutions" : "web-design-development", store ? "A shop to send people to" : "A website to send people to");
  // Only suggest these when the visitor told us which assets they have.
  if (p.assets.length) {
    if (!has(p, "brand")) add("branding-creative-design", "A consistent brand identity");
    if (!has(p, "videos") && chosenChannels(p).some((c) => c === "tiktok" || c === "meta" || c === "organic")) add("video-content", "Clips for ads and posts");
  }
  return [...out].map(([slug, why]) => ({ slug, why: why.join(", ") }));
}

/** Plain text version of the plan for the enquiry form. The visitor adds and edits it there. */
export function brief(p: Profile): string {
  const biz = businessOf(p);
  if (!biz) return "";
  const line = (label: string, v?: string) => (v?.trim() ? `${label}: ${v.trim()}` : "");
  const goals = objectives.filter((o) => p.goals.includes(o.id) && o.id !== p.primary).map((o) => o.label);
  return [
    "From the Marketing Studio",
    line("Business", [p.name.trim(), biz.label].filter(Boolean).join(", ")),
    line("What we offer", p.offer),
    line("Main goal", objectives.find((o) => o.id === p.primary)?.label),
    line("Other goals", goals.join(", ")),
    line("Ideal customers", p.audience),
    line("Area", [p.reach, p.places.trim()].filter(Boolean).join(", ")),
    ...biz.questions.map((q) => line(q.label.replace(/\?$/, ""), [p.answers[q.id] ?? ""].flat().join(", "))),
    line("Website", p.answers.hasStore ? "" : p.website),
    line("Social platforms", p.platforms.join(", ")),
    line("Running ads", p.ads),
    line("Monthly ad spend (separate from service fees)", p.budget === null ? "" : `${budgetLabel(p.budget, p.currency)}${p.budget > 0 ? ` ${p.currency}` : ""}`),
    line("Already have", assetOptions.filter((a) => p.assets.includes(a.id)).map((a) => a.label).join(", ")),
    line("Channels", chosenChannels(p).map((c) => channels[c].name).join(", ")),
  ].filter(Boolean).join("\n").slice(0, 3900);
}

export const summary = (p: Profile) => ({ goal: goalLabel(p), others: objectives.filter((o) => p.goals.includes(o.id) && o.id !== p.primary) });
