import type { SolutionSlug } from "./aiSolutions";
import type { Faq } from "./types";

/**
 * Content for the AI Automation service page (/services/ai-business-solutions).
 * Use cases and the demo workflow are illustrations, not deployed client systems, and are labelled
 * as such on the page. No metrics, prices or timelines are stated beyond the existing pricing data.
 */

export type AiIcon =
  | "chat" | "flow" | "spark" | "support" | "lead" | "calendar" | "mail" | "database" | "chart" | "cart" | "content"
  | "search" | "design" | "build" | "launch" | "target" | "puzzle" | "link" | "check" | "refresh"
  | "phone" | "trend" | "pipeline";

export const aiHero = {
  eyebrow: "AI Automation & Intelligent Systems",
  title: "Make AI do more of the work.",
  description:
    "We design and implement intelligent AI agents and automation systems that streamline operations, improve customer experiences and help businesses scale smarter.",
  note: "Not every problem needs AI. We start by mapping a real workflow and only automate where it genuinely saves effort.",
};

export interface AiPillar {
  id: string;
  number: string;
  icon: AiIcon;
  title: string;
  description: string;
  capabilities: string[];
  value: string;
  suitableFor: string;
  /** Solution pages that belong to this area. */
  solutions: SolutionSlug[];
}

export const aiPillars: AiPillar[] = [
  {
    id: "ai-agents",
    number: "01",
    icon: "chat",
    title: "AI Agents & Customer Experience",
    description:
      "Intelligent AI agents that interact with customers and leads, answer questions, qualify prospects, manage enquiries and assist with bookings around the clock.",
    capabilities: [
      "Custom AI customer support agents",
      "Website chatbots",
      "WhatsApp automation, where supported",
      "Email based AI interactions",
      "Automated lead qualification",
      "Appointment booking workflows",
      "Automated customer responses",
      "Lead collection and organisation",
      "Human handoff and escalation",
      "Business specific knowledge integration",
      "Brand voice and response guidelines",
      "AI voice assistants",
    ],
    value: "Respond faster, manage enquiries more efficiently and give customers a consistent experience.",
    suitableFor: "Businesses receiving frequent enquiries, customer questions, support requests or appointment bookings.",
    solutions: ["ai-voice-agents", "ai-chat-whatsapp-agents"],
  },
  {
    id: "workflow-automation",
    number: "02",
    icon: "flow",
    title: "Business Process & Workflow Automation",
    description:
      "Connect the applications you already use and automate repetitive operational tasks, reducing manual work and simplifying business processes.",
    capabilities: [
      "CRM automation",
      "Automated data entry",
      "Email and notification workflows",
      "Invoice processing workflows",
      "Automated reporting",
      "Customer follow up systems",
      "Application to application integrations (APIs)",
      "E-commerce workflow automation",
      "Document processing workflows",
      "AI assisted decision steps",
      "Process mapping and workflow optimisation",
      "Custom dashboards and internal tools",
      "Testing and documentation",
    ],
    value: "Reduce repetitive admin, improve consistency and connect processes that currently live in separate tools.",
    suitableFor: "Teams dealing with manual data entry, repetitive admin, many software tools and inefficient workflows.",
    solutions: ["workflow-automation", "crm-pipeline-setup", "custom-ai-tools"],
  },
  {
    id: "marketing-automation",
    number: "03",
    icon: "spark",
    title: "AI Marketing & Content Automation",
    description:
      "Systems that streamline content creation, marketing workflows and customer engagement while keeping your branding and communication standards.",
    capabilities: [
      "AI assisted content generation",
      "Brand specific content systems",
      "Social media content workflows",
      "Email marketing automation",
      "Product description generation",
      "Content repurposing",
      "Automated content distribution",
      "Human review and approval workflows",
      "Marketing workflow integration",
      "Basic performance tracking, where supported",
    ],
    value: "Keep marketing activity consistent while reducing repetitive content production.",
    suitableFor: "E-commerce brands, agencies, creators and service businesses that need consistent marketing content.",
    solutions: ["ai-lead-generation"],
  },
];

/** Outcomes by team. The features behind them are listed once, in the three pillars above. */
export const aiCapabilities: { icon: AiIcon; title: string; text: string }[] = [
  { icon: "support", title: "Customer support", text: "Common questions answered straight away, at any hour." },
  { icon: "lead", title: "Sales", text: "New leads sorted, so your team calls the right people first." },
  { icon: "calendar", title: "Scheduling", text: "Fewer missed appointments and less back and forth." },
  { icon: "mail", title: "Follow up", text: "Nobody is forgotten after the first message." },
  { icon: "database", title: "Data entry", text: "One accurate record instead of copying between tools." },
  { icon: "chart", title: "Reporting", text: "Numbers ready when you need them, without the spreadsheet work." },
  { icon: "cart", title: "Online orders", text: "Customers kept informed from checkout to delivery." },
  { icon: "content", title: "Marketing", text: "A steady flow of drafts for your team to approve." },
];

export const aiUseCases: { title: string; before: string; after: string; steps: string[] }[] = [
  {
    title: "Automated customer enquiries",
    before: "A business manually responds to the same customer questions again and again.",
    after: "An AI agent answers common questions, collects customer details and forwards complex enquiries to the right team member.",
    steps: ["Question arrives", "AI agent answers", "Details captured", "Complex cases to a person"],
  },
  {
    title: "Automated lead management",
    before: "Leads arrive through several channels and have to be organised by hand.",
    after: "A workflow collects lead information, categorises prospects and sends the relevant details to the sales team.",
    steps: ["Lead from any channel", "Data captured", "Lead qualified", "CRM updated", "Team notified"],
  },
  {
    title: "Automated appointment scheduling",
    before: "Staff coordinate appointments and send reminders manually.",
    after: "An integrated system handles booking requests, confirms appointments and sends reminders.",
    steps: ["Booking request", "Slot confirmed", "Calendar updated", "Reminder sent"],
  },
  {
    title: "Automated business reporting",
    before: "Employees collect information from different tools and assemble reports by hand.",
    after: "Workflows collect the relevant data and generate structured reports.",
    steps: ["Data from your tools", "Collected and cleaned", "Report generated", "Shared with the team"],
  },
  {
    title: "AI assisted content production",
    before: "Marketing teams repeatedly create similar content for several platforms.",
    after: "An AI assisted workflow drafts content for review and prepares approved content for distribution.",
    steps: ["Brief", "AI draft", "Human review", "Approved and scheduled"],
  },
];

export const aiProcess: { icon: AiIcon; title: string; description: string }[] = [
  { icon: "search", title: "Discover", description: "We understand your operations, identify repetitive tasks and find where automation can create value." },
  { icon: "design", title: "Design", description: "We plan the automation architecture, select suitable tools and design the solution around your requirements." },
  { icon: "build", title: "Build & test", description: "We develop the system, connect your applications, test the workflows with realistic cases and refine them." },
  { icon: "launch", title: "Launch & support", description: "We deploy, hand over documentation and offer monitoring, support and improvements where agreed." },
];

export const aiIndustries: { title: string; text: string }[] = [
  { title: "E-commerce & online retail", text: "Customer enquiries, order notifications, product workflows and marketing automation." },
  { title: "SaaS & technology", text: "Customer onboarding, support workflows and internal process automation." },
  { title: "Startups & growing businesses", text: "Lead management, operational workflows and repetitive administrative tasks." },
  { title: "Professional service providers", text: "Appointment booking, enquiry management and customer communication." },
  { title: "Digital agencies", text: "Client onboarding, reporting, content workflows and lead qualification." },
  { title: "Marketing & creative businesses", text: "Content production, email sequences and campaign workflows." },
  { title: "Real estate", text: "Property enquiries, viewing bookings, lead follow up and listing updates." },
  { title: "Healthcare & clinics", text: "Appointment booking, reminders and general enquiries. Any use of patient information depends on the privacy and healthcare rules that apply to you." },
  { title: "Education & training", text: "Course enquiries, enrolment steps, reminders and student questions." },
  { title: "Hospitality", text: "Reservations, guest questions, confirmations and review requests." },
];

export const aiWhy: { icon: AiIcon; title: string; text: string }[] = [
  { icon: "target", title: "Business first approach", text: "We begin with the actual business problem instead of introducing AI tools without a purpose." },
  { icon: "puzzle", title: "Tailored implementations", text: "Solutions are designed around your workflow, requirements and existing technology." },
  { icon: "link", title: "Connected ecosystems", text: "We integrate your applications so workflows run together instead of in separate silos." },
  { icon: "check", title: "Practical and honest", text: "We build systems that solve real operational problems, and explain plainly what a tool can and can’t be relied on to do." },
  { icon: "refresh", title: "Ongoing improvement", text: "Automations can be reviewed, maintained and improved as your requirements evolve." },
];

/** Kept from the previous page: commitments on data, review steps, costs and ownership. */
export const aiSafeguards = [
  "Data handling is agreed before work starts: which tools touch your data and where it goes.",
  "A human review step wherever an error would matter.",
  "Third party API usage and subscriptions are billed separately from our fees.",
  "Ownership and access to workflows are confirmed in your proposal.",
  "Monitoring and adjustments are available through our monthly packages.",
];

const f = (n: number, question: string, answer: string): Faq => ({
  id: `ai-automation-${n}`,
  serviceSlug: "ai-business-solutions",
  sortOrder: n,
  question,
  answer,
});

export const aiFaqs: Faq[] = [
  f(1, "What is AI automation?",
    "Using software, and AI where it helps, to carry out repetitive tasks automatically: answering common questions, moving data between tools, sending follow ups or preparing reports, so your team spends less time on routine work."),
  f(2, "Do I need AI for my business?",
    "Not necessarily. We start with your workflow and only recommend AI or automation where it will genuinely save effort or improve quality."),
  f(3, "Can you build custom AI agents?",
    "Yes. We build AI agents for customer support, enquiries, lead qualification and booking, trained on your business information and set up with your brand voice and clear handoff to a person."),
  f(4, "Can AI automation integrate with my existing applications?",
    "Usually, yes. We connect tools through their available integrations and APIs, using platforms such as Make, n8n and Zapier. We confirm what your specific applications support during discovery, before anything is promised."),
  f(5, "Can you automate WhatsApp and website enquiries?",
    "Website enquiries, yes. WhatsApp automation is possible where WhatsApp’s business platform and your account set up support it, which we check at the start."),
  f(6, "What happens to my data?",
    "Data handling is discussed before any work starts. We explain which tools touch your data, where it goes, and the safeguards in place."),
  f(7, "Can the tools make mistakes?",
    "Yes, so we design a human review step wherever an error would matter, and we tell you plainly what a tool can and can’t be relied on to do."),
  f(8, "How long does an automation project take?",
    "It depends on the number of workflows, the integrations involved and how complex the logic is. We confirm a realistic schedule in your proposal once the scope is clear."),
  f(9, "Do I need technical knowledge to use the systems?",
    "No. Handover includes documentation and a walkthrough so your team understands how the system works and what to do when it needs changing."),
  f(10, "Do you provide ongoing maintenance and support?",
    "Yes. Monitoring, troubleshooting and improvements are available through our monthly support packages, shown in the pricing above."),
  f(11, "Can you automate our existing workflows?",
    "Yes. Most projects start from a process you already run. We map how it works today, then automate the repetitive steps around your current tools."),
  f(12, "How much does AI automation cost?",
    "One simple workflow starts from the price shown above. Larger builds, such as several connected workflows, lead generation or a CRM, have their own starting prices on their pages. Voice and chat agents run on separate monthly plans with a setup fee. Third party subscriptions, API usage and hosting are separate."),
];
