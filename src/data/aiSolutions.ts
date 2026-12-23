import type { AiIcon } from "./aiAutomation";
import type { Faq } from "./types";

/**
 * AI Agents & Business Automation: the six service pages at /business-solutions/[slug].
 *
 * CLIENT TO CONFIRM: prices, minute allowances, typical timelines and the tool lists. Prices follow the
 * reference site the client supplied, reduced by 20% at the client’s request (rounded to the nearest 49 or 99).
 * The demos on these pages are illustrations and are labelled as such. No client results are claimed.
 */

/** Overview page for the whole group (the existing AI service page). */
export const AI_HUB = "/services/ai-business-solutions";
export const solutionHref = (slug: string) => `/business-solutions/${slug}`;
/** Enquiry form link with the AI service and the chosen option already selected. */
export const solutionEnquiry = (pkg: string) => `/contact?${new URLSearchParams({ service: "ai-business-solutions", package: pkg })}`;

export interface SolutionTool { name: string; logo: string; note: string }
export interface SolutionPlan { name: string; price: number; bestFor: string; features: string[]; popular?: boolean }
export type SolutionPricing =
  | { kind: "monthly"; setup: number; plans: SolutionPlan[] }
  | { kind: "build"; from: number; includes: string[]; factors: string[] };

export type SolutionSlug =
  | "ai-voice-agents" | "ai-chat-whatsapp-agents" | "workflow-automation"
  | "ai-lead-generation" | "crm-pipeline-setup" | "custom-ai-tools";

interface Point { icon: AiIcon; title: string; text: string }

export interface AiSolution {
  slug: SolutionSlug;
  icon: AiIcon;
  title: string;
  /** The service's own call to action. */
  cta: string;
  /** One line shown in the menus. */
  menu: string;
  headline: string;
  description: string;
  /** The everyday problem it solves, shown on the overview page. */
  problem: string;
  bestFor: string;
  timeline: string;
  included: Point[];
  tools: SolutionTool[];
  pricing: SolutionPricing;
  process: (Point & { when: string })[];
  why: Point[];
  faqs: Faq[];
  /** Plain language rules shown under the plans. */
  planDetails?: { title: string; text: string }[];
}

const T = {
  vapi: { name: "Vapi", logo: "/tools/vapi.png", note: "Voice agent platform" },
  twilio: { name: "Twilio", logo: "/tools/twilio.svg", note: "Phone numbers & SMS" },
  eleven: { name: "ElevenLabs", logo: "/tools/elevenlabs.svg", note: "Natural voices" },
  openai: { name: "OpenAI", logo: "/tools/openai.svg", note: "Language model" },
  claude: { name: "Claude", logo: "/tools/claude.svg", note: "Language model" },
  gcal: { name: "Google Calendar", logo: "/tools/googlecalendar.svg", note: "Bookings" },
  gsheets: { name: "Google Sheets", logo: "/tools/googlesheets.svg", note: "Data & reports" },
  gdrive: { name: "Google Drive", logo: "/tools/googledrive.svg", note: "Documents" },
  gmail: { name: "Gmail", logo: "/tools/gmail.svg", note: "Email" },
  hubspot: { name: "HubSpot", logo: "/tools/hubspot.svg", note: "CRM" },
  highlevel: { name: "HighLevel", logo: "/tools/highlevel.png", note: "CRM & marketing" },
  pipedrive: { name: "Pipedrive", logo: "/tools/pipedrive.png", note: "Sales CRM" },
  whatsapp: { name: "WhatsApp", logo: "/tools/whatsapp.svg", note: "Business messaging" },
  instagram: { name: "Instagram", logo: "/tools/instagram.svg", note: "Direct messages" },
  messenger: { name: "Messenger", logo: "/tools/messenger.svg", note: "Facebook chat" },
  n8n: { name: "n8n", logo: "/tools/n8n.svg", note: "Workflows" },
  make: { name: "Make", logo: "/tools/make.svg", note: "Workflows" },
  zapier: { name: "Zapier", logo: "/tools/zapier-mark.png", note: "App connections" },
  slack: { name: "Slack", logo: "/tools/slack.svg", note: "Team alerts" },
  quickbooks: { name: "QuickBooks", logo: "/tools/quickbooks.svg", note: "Accounting" },
  apollo: { name: "Apollo", logo: "/tools/apollo.png", note: "Prospect data" },
  clay: { name: "Clay", logo: "/tools/clay.png", note: "Lead enrichment" },
  instantly: { name: "Instantly", logo: "/tools/instantly.png", note: "Email outreach" },
  linkedin: { name: "LinkedIn", logo: "/tools/linkedin.svg", note: "B2B outreach" },
  meta: { name: "Meta Ads", logo: "/tools/meta.svg", note: "Lead ads" },
  stripe: { name: "Stripe", logo: "/tools/stripe.svg", note: "Payments" },
  react: { name: "React", logo: "/tools/react.svg", note: "Interfaces" },
  next: { name: "Next.js", logo: "/tools/nextdotjs.svg", note: "Web apps" },
  supabase: { name: "Supabase", logo: "/tools/supabase.svg", note: "Database & logins" },
  postgres: { name: "PostgreSQL", logo: "/tools/postgresql.svg", note: "Data storage" },
  vercel: { name: "Vercel", logo: "/tools/vercel.svg", note: "Hosting" },
} satisfies Record<string, SolutionTool>;

/** Voice and chat share one set of agent plans (minutes cover calls and conversations). */
const agentPlans: SolutionPricing = {
  kind: "monthly",
  setup: 399,
  plans: [
    {
      name: "Starter", price: 149, bestFor: "Small teams losing leads to missed calls and slow replies.",
      features: ["100 agent minutes a month", "Leads qualified and saved to your CRM", "1 outbound follow up campaign", "Transcripts and summaries", "Email support"],
    },
    {
      name: "Growth", price: 299, popular: true, bestFor: "Growing businesses with busy phones and inboxes.",
      features: ["300 agent minutes a month", "Calls, WhatsApp, SMS and email in one agent", "Appointments booked in your calendar", "Up to 5 workflows", "Up to 3 outbound campaigns", "Transcripts and summaries"],
    },
    {
      name: "Professional", price: 549, bestFor: "Teams automating the whole enquiry to booking journey.",
      features: ["1,000 agent minutes a month", "Unlimited workflows", "Up to 5 outbound campaigns at once", "CRM, Slack, Google Calendar and Zapier connected", "Transcripts and summaries"],
    },
  ],
};

const faqs = (slug: SolutionSlug, list: [string, string][]): Faq[] =>
  list.map(([question, answer], i) => ({ id: `${slug}-${i + 1}`, serviceSlug: "ai-business-solutions", sortOrder: i + 1, question, answer }));

/** Cancellation and carry over follow the Terms page. Points the client has not fixed are left to the proposal. */
const agentTerms = (kind: "voice" | "chat"): { title: string; text: string }[] => [
  kind === "voice"
    ? { title: "How minutes are counted", text: "A minute is time your agent spends connected on a call, incoming or outgoing. How part minutes are rounded is stated in your proposal." }
    : { title: "How minutes are counted", text: "Your monthly minutes cover the conversations your agent handles. How messages are converted into minutes is stated in your proposal." },
  { title: "Going over your minutes", text: "We agree an overage rate in your proposal before launch. You can also move to a larger plan." },
  { title: "Unused minutes", text: "They do not carry over to the next month unless we agree it in writing." },
  { title: "Outbound campaigns", text: "Starter includes 1, Growth up to 3 and Professional up to 5 at once. You need permission to contact the people on your list, and local rules on calls and messages apply." },
  kind === "voice"
    ? { title: "What the $399 setup covers", text: "Reviewing your calls, writing the script for your approval, connecting your calendar and CRM, setting handoff rules, test calls and launch." }
    : { title: "What the $399 setup covers", text: "Collecting your FAQs and policies, training the agent, connecting your channels, setting handoff rules, testing and launch." },
  kind === "voice"
    ? { title: "Phone number and carrier costs", text: "Phone numbers, call charges and SMS are billed by the phone provider and are not part of the plan price." }
    : { title: "Messaging costs", text: "WhatsApp and SMS charges are billed by the messaging provider and are not part of the plan price." },
  { title: "Renewal and cancellation", text: "Plans are billed in advance and renew each month. Cancel with at least 30 days’ written notice by email, unless your proposal says otherwise." },
  ...(kind === "voice"
    ? [
        { title: "Bookings and handoff", text: "The agent books into the availability you share with it. Calls it can’t handle, or callers who ask for a person, follow the handoff rules you approve." },
        { title: "Emergencies", text: "The agent is not an emergency service. We agree the wording for urgent calls with you, including directing callers to local emergency services." },
      ]
    : []),
];

export const aiSolutions: AiSolution[] = [
  {
    slug: "ai-voice-agents",
    icon: "phone",
    title: "AI Voice Agents",
    cta: "Explore AI Voice Agents",
    menu: "Never miss a call again. Book more jobs, even at 2am",
    headline: "Every call answered. Even at 2am.",
    description: "A voice agent that picks up, answers questions, qualifies the caller and books the appointment, then passes anything complex to your team.",
    problem: "Calls go unanswered in the evening, at weekends and when the line is busy, and those callers try someone else.",
    bestFor: "Clinics, home services, real estate, restaurants",
    timeline: "2 to 3 weeks",
    included: [
      { icon: "phone", title: "24/7 answering", text: "Evenings, weekends and busy lines." },
      { icon: "calendar", title: "Live booking", text: "Straight into your calendar." },
      { icon: "lead", title: "Caller qualification", text: "Your questions, asked every time." },
      { icon: "refresh", title: "Missed call follow up", text: "New leads get a call back." },
      { icon: "support", title: "Human handoff", text: "Complex calls go to your team." },
      { icon: "content", title: "Call summaries", text: "Transcript and notes in your CRM." },
    ],
    tools: [T.vapi, T.twilio, T.eleven, T.openai, T.gcal, T.hubspot, T.n8n, T.slack],
    pricing: agentPlans,
    planDetails: agentTerms("voice"),
    process: [
      { icon: "search", title: "Listen", when: "Day 1", text: "We review the calls you get and the ones you miss." },
      { icon: "design", title: "Script", when: "Week 1", text: "You approve the answers, tone and handoff rules." },
      { icon: "build", title: "Build & test call", when: "Weeks 1 to 2", text: "We connect your calendar and test real scenarios." },
      { icon: "launch", title: "Go live & tune", when: "Weeks 2 to 3", text: "We launch, review calls and refine the answers." },
    ],
    why: [
      { icon: "check", title: "You approve the script", text: "The agent works from answers you sign off." },
      { icon: "support", title: "Never a dead end", text: "Callers can always ask for a person." },
      { icon: "link", title: "Connected from day one", text: "Calendar, CRM and phone work together." },
    ],
    faqs: faqs("ai-voice-agents", [
      ["What can a voice agent handle?", "Common questions, caller qualification, appointment booking, missed call follow up and message taking. Anything outside its agreed limits is passed to your team."],
      ["Will callers know it is AI?", "We recommend introducing it as a virtual assistant. Some regions require this, and it keeps expectations clear."],
      ["Can I keep my current phone number?", "Usually, yes. Calls can normally be forwarded from your existing number. We confirm this with your phone provider before building."],
      ["What if I go over my minutes?", "We agree an overage rate in your proposal before launch, so there are no surprises. You can also move to a larger plan."],
      ["How long does setup take?", "Typically 2 to 3 weeks, including scripting, connections and test calls. Your proposal confirms the schedule."],
    ]),
  },
  {
    slug: "ai-chat-whatsapp-agents",
    icon: "chat",
    title: "AI Chat and WhatsApp Agents",
    cta: "Explore AI Agents",
    menu: "Answer leads in seconds on web, WhatsApp and Instagram",
    headline: "One assistant. Every inbox.",
    description: "An AI chat agent trained on your services, prices and policies. It replies on your website, WhatsApp, Instagram and Messenger, and hands warm leads to your team.",
    problem: "The same questions arrive in several inboxes, and slow replies cost you leads.",
    bestFor: "Ecommerce, clinics, service businesses",
    timeline: "1 to 2 weeks",
    included: [
      { icon: "chat", title: "Trained on your business", text: "Services, prices and policies." },
      { icon: "link", title: "Four channels, one agent", text: "Web, WhatsApp, Instagram, Messenger." },
      { icon: "lead", title: "Lead capture", text: "Contact details saved to your CRM." },
      { icon: "calendar", title: "Bookings and quotes", text: "Requests handled in the chat." },
      { icon: "support", title: "Team takeover", text: "Full conversation attached." },
      { icon: "refresh", title: "Regular reviews", text: "Answers checked and improved." },
    ],
    tools: [T.whatsapp, T.instagram, T.messenger, T.openai, T.claude, T.n8n, T.hubspot, T.gcal],
    pricing: agentPlans,
    planDetails: agentTerms("chat"),
    process: [
      { icon: "search", title: "Collect", when: "Day 1", text: "We gather your FAQs, prices and policies." },
      { icon: "design", title: "Train", when: "Week 1", text: "We set the tone, limits and handoff rules." },
      { icon: "build", title: "Connect & test", when: "Week 1", text: "We link your channels and try difficult questions." },
      { icon: "launch", title: "Launch & improve", when: "Week 2", text: "We go live and review real conversations." },
    ],
    why: [
      { icon: "target", title: "Sounds like you", text: "Your tone and your words, not a generic bot." },
      { icon: "check", title: "Built with limits", text: "Clear rules for when a person steps in." },
      { icon: "database", title: "Leads in one place", text: "Every channel feeds the same CRM." },
    ],
    faqs: faqs("ai-chat-whatsapp-agents", [
      ["Which channels does it work on?", "Your website, WhatsApp, Instagram messages and Facebook Messenger, subject to each platform’s business account requirements."],
      ["Do I need a WhatsApp Business account?", "Yes. WhatsApp automation runs through its business platform. We check your account and guide you through the setup."],
      ["Can my team take over a chat?", "Yes. A person can step in and will see the full conversation so far."],
      ["What if it gets an answer wrong?", "AI can make mistakes, so we limit it to approved information, set clear handoff rules and review conversations after launch."],
      ["How quickly can it go live?", "Typically 1 to 2 weeks. WhatsApp approval times can affect this."],
    ]),
  },
  {
    slug: "workflow-automation",
    icon: "flow",
    title: "Workflow Automation",
    cta: "Automate Your Workflow",
    menu: "Get hours back every week. Busywork runs itself",
    headline: "Busywork that runs itself.",
    description: "We replace copying, pasting and chasing with workflows that move leads, orders, invoices and reports between your tools automatically.",
    problem: "Your team spends hours copying, pasting and chasing between tools.",
    bestFor: "Agencies, ecommerce, operations teams",
    timeline: "1 to 3 weeks",
    included: [
      { icon: "search", title: "Process map", text: "What to automate, and what not to." },
      { icon: "link", title: "Connected tools", text: "CRM, email, sheets and accounts." },
      { icon: "flow", title: "Automatic handovers", text: "Onboarding, invoices and orders." },
      { icon: "spark", title: "AI steps", text: "Sort, summarise and draft." },
      { icon: "check", title: "Failure alerts", text: "You know if something breaks." },
      { icon: "content", title: "Clear handover", text: "Guides your team can follow." },
    ],
    tools: [T.n8n, T.make, T.zapier, T.gsheets, T.gmail, T.slack, T.quickbooks, T.openai],
    pricing: {
      kind: "build", from: 1199,
      includes: ["Process map and automation plan", "Your tools connected", "AI sorting, summaries or drafts", "Testing and failure alerts", "Handover guide and walkthrough"],
      factors: ["Number of workflows", "Apps to connect", "AI steps", "Approval steps"],
    },
    process: [
      { icon: "search", title: "Map", when: "Day 1", text: "We find the repetitive steps costing you time." },
      { icon: "design", title: "Plan", when: "Week 1", text: "You get a clear diagram and a fixed quote." },
      { icon: "build", title: "Build & test", when: "Weeks 1 to 2", text: "We connect your tools and test edge cases." },
      { icon: "launch", title: "Switch on", when: "Weeks 2 to 3", text: "We launch, train your team and hand over." },
    ],
    why: [
      { icon: "target", title: "Biggest win first", text: "We start with the task wasting the most time." },
      { icon: "puzzle", title: "Keep your tools", text: "We build around what you already use." },
      { icon: "check", title: "Alerts in every build", text: "So a problem doesn’t go unnoticed." },
    ],
    faqs: faqs("workflow-automation", [
      ["What can you automate?", "Lead handling, follow ups, invoices, client onboarding, order updates, stock syncing and recurring reports are common starting points."],
      ["Which platforms do you use?", "Mainly n8n, Make and Zapier. We recommend one based on your volume, budget and how complex the logic is."],
      ["What happens if a workflow breaks?", "Each build includes failure alerts. Ongoing monitoring and fixes are available through our monthly support packages."],
      ["Are software subscriptions included?", "No. Third party subscriptions and API usage are billed separately, and we estimate them before you commit."],
      ["How long does it take?", "Typically 1 to 3 weeks, depending on the number of workflows and integrations."],
    ]),
  },
  {
    slug: "ai-lead-generation",
    icon: "trend",
    title: "AI Lead Generation",
    cta: "Get More Qualified Leads",
    menu: "A steady flow of qualified leads without cold calling",
    headline: "More of the right conversations.",
    description: "We find businesses that match your ideal customer, research them, send personal outreach and bring interested replies straight to you.",
    problem: "Finding and researching the right prospects by hand takes time away from selling.",
    bestFor: "B2B services, agencies, consultants, brokers",
    timeline: "2 to 3 weeks",
    included: [
      { icon: "target", title: "Ideal customer list", text: "Matched to your criteria." },
      { icon: "search", title: "Lead research", text: "Role, company and useful context." },
      { icon: "mail", title: "Personal outreach", text: "Email and LinkedIn messages." },
      { icon: "check", title: "Inbox setup", text: "Sending domains configured and warmed." },
      { icon: "refresh", title: "Ad lead follow up", text: "New leads contacted promptly." },
      { icon: "chart", title: "Weekly report", text: "Sent, replied and booked." },
    ],
    tools: [T.apollo, T.clay, T.instantly, T.linkedin, T.meta, T.openai, T.hubspot, T.n8n],
    pricing: {
      kind: "build", from: 1599,
      includes: ["Ideal customer profile and list", "Lead enrichment setup", "Email and LinkedIn sequences", "Sending domains configured", "Replies routed to your inbox"],
      factors: ["Size of your market", "Number of channels", "Lead volume", "CRM integration"],
    },
    process: [
      { icon: "target", title: "Define", when: "Day 1", text: "We agree who your best customers are." },
      { icon: "database", title: "Build the list", when: "Week 1", text: "We find and research matching prospects." },
      { icon: "mail", title: "Write & warm up", when: "Weeks 1 to 2", text: "You approve the messages while inboxes warm up." },
      { icon: "launch", title: "Send & refine", when: "Weeks 2 to 3", text: "We launch, track replies and improve." },
    ],
    why: [
      { icon: "target", title: "Quality over volume", text: "Fewer, better matched prospects." },
      { icon: "design", title: "Messages you approve", text: "You sign off every sequence before it starts." },
      { icon: "chart", title: "Honest reporting", text: "Replies and bookings, not vanity numbers." },
    ],
    faqs: faqs("ai-lead-generation", [
      ["How does it work?", "We define your ideal customer, build and research a list, write personalised outreach and route interested replies to your team."],
      ["Do you guarantee a number of leads?", "No. Results depend on your offer, market and follow up. We report activity and replies openly so you can judge performance."],
      ["Is cold outreach allowed?", "Rules vary by country. We plan around the regulations for your target market and include opt outs. You remain responsible for your legal obligations."],
      ["Will it harm my main email domain?", "We normally send from separate, properly configured domains to protect your main one."],
      ["How long until it is running?", "Setup typically takes 2 to 3 weeks, including inbox warm up."],
    ]),
  },
  {
    slug: "crm-pipeline-setup",
    icon: "pipeline",
    title: "CRM and Pipeline Setup",
    cta: "Streamline Your Sales",
    menu: "See every deal clearly and stop leads slipping away",
    headline: "See every deal. Lose fewer of them.",
    description: "A CRM set up around how you actually sell, with clear stages, automatic follow ups and a dashboard that shows what needs attention.",
    problem: "Deals live in spreadsheets or a messy CRM, so follow ups get missed.",
    bestFor: "Teams leaving spreadsheets or fixing a messy CRM",
    timeline: "1 to 2 weeks",
    included: [
      { icon: "pipeline", title: "Custom pipeline", text: "Stages that match your sales." },
      { icon: "database", title: "Contact migration", text: "Moved from sheets or an old CRM." },
      { icon: "mail", title: "Automatic follow ups", text: "Reminders and nurture emails." },
      { icon: "link", title: "Forms and calendars", text: "New leads arrive by themselves." },
      { icon: "chart", title: "Sales dashboard", text: "Pipeline value and activity." },
      { icon: "support", title: "Team training", text: "So people actually use it." },
    ],
    tools: [T.highlevel, T.hubspot, T.pipedrive, T.gcal, T.gmail, T.stripe, T.zapier, T.slack],
    pricing: {
      kind: "build", from: 1049,
      includes: ["Pipeline designed around your sales", "Contacts imported and tidied", "Automatic follow ups and reminders", "Forms and calendar connected", "Dashboard and team training"],
      factors: ["Number of contacts", "Number of pipelines", "Integrations", "Team size"],
    },
    process: [
      { icon: "search", title: "Understand", when: "Day 1", text: "We learn how a lead becomes a customer." },
      { icon: "design", title: "Design", when: "Week 1", text: "We map the stages, fields and follow ups." },
      { icon: "database", title: "Set up & move", when: "Week 1", text: "We configure the CRM and import your contacts." },
      { icon: "launch", title: "Train & launch", when: "Week 2", text: "Your team learns it on real deals." },
    ],
    why: [
      { icon: "target", title: "Built for your sales", text: "Not a default template." },
      { icon: "puzzle", title: "Simple enough to use", text: "Only the fields your team needs." },
      { icon: "refresh", title: "Follow up built in", text: "The system remembers, so you can sell." },
    ],
    faqs: faqs("crm-pipeline-setup", [
      ["Which CRM should I choose?", "We work with HighLevel, HubSpot and Pipedrive and recommend one based on your team, budget and sales process."],
      ["Can you move my existing contacts?", "Yes. We import contacts and deals from spreadsheets or most CRMs and tidy duplicates along the way."],
      ["Can you fix a CRM we already have?", "Yes. We often start by simplifying the stages and fields already in place."],
      ["Is the CRM subscription included?", "No. You pay the provider directly and keep control of the account."],
      ["How long does setup take?", "Typically 1 to 2 weeks, including training. Large migrations take longer."],
    ]),
  },
  {
    slug: "custom-ai-tools",
    icon: "build",
    title: "Custom AI Tools and Portals",
    cta: "Discuss Your Project",
    menu: "Your own dashboards and portals that save your team time",
    headline: "The tool your team wishes existed.",
    description: "Internal dashboards, client portals and document tools built around your process, for when off the shelf software does not fit.",
    problem: "Off the shelf software does not fit how your team works, so spreadsheets fill the gaps.",
    bestFor: "Document heavy teams and unique processes",
    timeline: "4 to 8 weeks",
    included: [
      { icon: "design", title: "Clickable prototype", text: "See it before we build it." },
      { icon: "chart", title: "Internal dashboards", text: "Replace messy spreadsheets." },
      { icon: "support", title: "Client portals", text: "Customers find answers themselves." },
      { icon: "content", title: "Document reading", text: "Key data pulled out for review." },
      { icon: "check", title: "Secure logins", text: "The right access for each person." },
      { icon: "refresh", title: "Ongoing support", text: "Monitoring and improvements available." },
    ],
    tools: [T.react, T.next, T.supabase, T.postgres, T.openai, T.claude, T.gdrive, T.vercel],
    pricing: {
      kind: "build", from: 3599,
      includes: ["Discovery and clickable prototype", "Custom dashboard, portal or tool", "AI search or document reading", "Secure logins and roles", "Launch, training and documentation"],
      factors: ["Number of screens", "User roles", "Integrations", "Document types and volume"],
    },
    process: [
      { icon: "search", title: "Scope", when: "Week 1", text: "We define the users, data and the job to be done." },
      { icon: "design", title: "Prototype", when: "Weeks 1 to 2", text: "You click through it before we build." },
      { icon: "build", title: "Build in stages", when: "Weeks 2 to 7", text: "You review working versions as we go." },
      { icon: "launch", title: "Launch & support", when: "By week 8", text: "We deploy, train your team and hand over." },
    ],
    why: [
      { icon: "design", title: "See it first", text: "A prototype before the full build." },
      { icon: "check", title: "Access planned early", text: "Roles are agreed before we build." },
      { icon: "puzzle", title: "Fits your process", text: "Not the other way around." },
    ],
    faqs: faqs("custom-ai-tools", [
      ["What kind of tools do you build?", "Internal dashboards, client portals, AI search over your documents, and tools that pull data from invoices, forms and contracts."],
      ["Will it use our own data?", "Yes, with access limited to the right people. We agree where data is stored and which providers process it before work starts."],
      ["Is document reading always accurate?", "No. We include a review step so a person can check important fields before they are saved."],
      ["Who owns the finished tool?", "Ownership and access are confirmed in your proposal before work begins."],
      ["How long does a build take?", "Typically 4 to 8 weeks, depending on screens, roles and integrations."],
    ]),
  },
];

export const getSolution = (slug: string) => aiSolutions.find((s) => s.slug === slug);

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
/** "From $149/month" or "From $1,199", read from the solution's own pricing. */
export const solutionFrom = ({ pricing: p }: AiSolution) => (p.kind === "monthly" ? `From ${usd(p.plans[0]!.price)}/month` : `From ${usd(p.from)}`);

/** The small subset the menus, footer and cards need. */
/** "Explore ..." labels lead to information; every other label opens the enquiry form. */
export const ctaExplores = (s: AiSolution) => s.cta.startsWith("Explore");

export const solutionLinks = aiSolutions.map(({ slug, title, menu, cta }) => ({ slug, title, cta, desc: menu, href: solutionHref(slug) }));
