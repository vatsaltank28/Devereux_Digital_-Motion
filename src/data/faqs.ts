import type { Faq } from "./types";

/**
 * FAQ content, DRAFT.
 *
 * PRD §9 S09: answers must reflect Devereux Digitals’ real policies. Policies were not supplied,
 * so every answer is deliberately non committal: it describes how a good project is scoped and
 * states that specifics (timelines, revision rounds, payment terms) are confirmed in the written
 * proposal. The client must review and replace these before launch (see README content checklist).
 */
const q = (
  serviceSlug: string | undefined,
  sortOrder: number,
  question: string,
  answer: string,
): Faq => ({ id: `${serviceSlug ?? "general"}-${sortOrder}`, serviceSlug, sortOrder, question, answer });

export const faqs: Faq[] = [
  // ── General ──────────────────────────────────────────────────────────────
  q(undefined, 1, "How do I start a project with Devereux Digitals?",
    "Send an enquiry through the contact form with a short summary of what you need. We’ll reply to talk through the scope and whether we’re the right fit before anything is agreed."),
  q(undefined, 2, "How long will my project take?",
    "It depends on scope and on how quickly feedback and content arrive. We confirm a realistic schedule in the written proposal before work begins."),
  q(undefined, 3, "How are projects priced?",
    "Our pricing page lists starting prices and monthly packages for every service. Final pricing depends on your scope, so you receive a tailored proposal. It sets out what is included, what is not, and how payment is structured."),
  q(undefined, 4, "Do you work with more than one service at a time?",
    "Yes. Many projects combine services, for example a website with a launch campaign. We can plan them together so the work fits."),

  // ── Web design & development ────────────────────────────────────────────
  q("web-design-development", 1, "How long does a website project take?",
    "A focused landing page and a multi page business site are very different jobs. We confirm a schedule in the proposal once we understand page count, content readiness and integrations."),
  q("web-design-development", 2, "How many rounds of revisions are included?",
    "The number of review rounds is set out in the proposal for each project. Defined rounds at design and build stages keep feedback focused and the project moving."),
  q("web-design-development", 3, "What do I need to provide?",
    "Ideally your logo and brand assets, the content you already have, and examples of sites you like. If copy or photography doesn’t exist yet, we can scope that as part of the project."),
  q("web-design-development", 4, "Will I own the website and have access to it?",
    "Ownership and access arrangements are stated in the proposal. We hand over the access and documentation you need to manage the site after launch."),
  q("web-design-development", 5, "Do you provide support after launch?",
    "Post launch support and maintenance can be agreed as an option in the proposal, depending on how much help you want."),

  // ── Digital marketing ───────────────────────────────────────────────────
  q("digital-marketing", 1, "Which channels will you manage?",
    "We recommend channels based on your audience and goals during the strategy stage, then agree exactly which ones we manage before work starts."),
  q("digital-marketing", 2, "Can you guarantee rankings or follower growth?",
    "No. Search rankings and audience growth depend on factors outside any agency’s control. We commit to a clear plan, consistent execution and honest reporting."),
  q("digital-marketing", 3, "How often will I receive reports?",
    "Reporting frequency is agreed in the proposal. Each report explains what happened, what it means and what we recommend next."),
  q("digital-marketing", 4, "Do I need to supply content?",
    "It helps to have your expertise, product details and brand assets available. We can handle writing and creative production if the scope includes them."),

  // ── Paid advertising ────────────────────────────────────────────────────
  q("paid-advertising", 1, "Who controls the ad budget?",
    "You do. Ad spend is paid to the platforms and set by you; our fees are separate and set out in the proposal."),
  q("paid-advertising", 2, "Can you promise a specific return?",
    "No. Results depend on your offer, market and budget. We structure campaigns so performance is measurable and decisions are evidence based."),
  q("paid-advertising", 3, "Who owns the advertising accounts?",
    "We recommend that ads accounts are owned by your business, with us given access to manage them. Arrangements are confirmed in the proposal."),
  q("paid-advertising", 4, "How quickly will I see results?",
    "Campaigns usually need an initial testing period before patterns are clear. We share early signals as they appear and explain what they do and don’t tell us."),

  // ── Ecommerce ──────────────────────────────────────────────────────────
  q("ecommerce-solutions", 1, "Which ecommerce platform do you build on?",
    "We recommend a platform based on your catalogue, team and budget during the requirements stage. The choice and its tradeoffs are explained in the proposal."),
  q("ecommerce-solutions", 2, "Can you migrate my existing store?",
    "Migration of products, customers and content can be scoped when we understand the volume and the current platform."),
  q("ecommerce-solutions", 3, "Who sets up payments and shipping?",
    "We configure and test them with you. Accounts with payment providers and carriers remain in your business’s name."),
  q("ecommerce-solutions", 4, "Do you support the store after launch?",
    "Ongoing support and optimization can be agreed as an option, depending on how much help your team wants."),

  // ── Video & content ─────────────────────────────────────────────────────
  q("video-content", 1, "Do you handle scripting and planning?",
    "Yes, planning is part of the process. We agree the idea, script and shot list with you before any filming happens."),
  q("video-content", 2, "Which formats will I receive?",
    "The delivery formats are listed in the proposal. We plan for multiple formats from the start so each channel gets a properly framed version."),
  q("video-content", 3, "How are revisions handled?",
    "Feedback rounds on each edit are defined in the proposal so everyone knows what to expect."),
  q("video-content", 4, "Who owns the final footage and files?",
    "Usage rights and file ownership are written into the proposal. Talent, music and location permissions are covered at the planning stage."),

  // ── AI & business solutions ─────────────────────────────────────────────
  q("ai-business-solutions", 1, "Do I need AI for my business?",
    "Not necessarily. We start with your workflow and only recommend AI or automation where it will genuinely save effort or improve quality."),
  q("ai-business-solutions", 2, "What happens to my data?",
    "Data handling is discussed before any work starts. We explain which tools touch your data, where it goes, and the safeguards in place."),
  q("ai-business-solutions", 3, "Can the tools make mistakes?",
    "Yes, so we design a human review step wherever an error would matter, and we tell you plainly what a tool can and can’t be relied on to do."),
  q("ai-business-solutions", 4, "Will my team be able to use it?",
    "Handover includes documentation and a walkthrough so your team understands how the tool works and what to do when it needs changing."),

  // ── Branding & creative design ──────────────────────────────────────────
  q("branding-creative-design", 1, "What will I receive at the end?",
    "The deliverables depend on scope, from a logo and core identity to a full system with guidelines and templates. The proposal lists each item."),
  q("branding-creative-design", 2, "How many creative directions will you present?",
    "The number of concepts and revision rounds is set out in the proposal so the creative process stays focused."),
  q("branding-creative-design", 3, "Do I own the brand once it’s finished?",
    "Rights and ownership of final artwork are stated in the proposal and transferred as agreed on completion."),
  q("branding-creative-design", 4, "Can you refresh an existing brand instead of starting over?",
    "Yes. A refresh can modernize and tighten an identity while keeping the recognition you’ve already built."),
];

const home = (sortOrder: number, question: string, answer: string): Faq => ({ id: `home-${sortOrder}`, sortOrder, question, answer });

/** The client's twelve general questions, grouped as on the full FAQ page. */
export const faqGroups: { id: string; title: string; faqs: Faq[] }[] = [
  {
    id: "general",
    title: "General questions",
    faqs: [
      home(1, "What does Devereux Digitals do?", "Devereux Digitals is a US-based digital agency helping brands, businesses, creators, startups and digital platforms build, improve and grow through technology, digital marketing and AI-powered solutions."),
      home(2, "What services do you offer?", "We offer website design and development, ecommerce solutions, branding and graphic design, digital marketing, AI automation, AI agents and other digital solutions. Visit our Services page to explore each service."),
      home(3, "Can I hire you for just one service?", "Absolutely. You can work with us on an individual project or combine multiple services into a complete digital solution."),
      home(4, "Do you work with clients outside the United States?", "Yes. We work with clients internationally, including brands, businesses, creators and startups across different markets."),
    ],
  },
  {
    id: "projects-pricing",
    title: "Projects and pricing",
    faqs: [
      home(5, "How much do your services cost?", "Pricing depends on the service, project requirements, complexity and deliverables. We offer different starting options, as well as custom quotes for projects that need a more tailored solution."),
      home(6, "How long does a project take?", "Timelines depend on the type and complexity of the project. We’ll establish an estimated timeline, milestones and deliverables before work begins."),
      home(7, "How do I get started?", "Start by submitting an enquiry or booking a consultation. Tell us what you’re trying to achieve, and we’ll help identify the right solution and next steps."),
      home(8, "What if I don’t know exactly what I need?", "That’s completely fine. Tell us about your goals or the problem you’re trying to solve. We’ll help you understand the available options and recommend a suitable direction."),
    ],
  },
  {
    id: "ai-development-support",
    title: "AI, development and ongoing support",
    faqs: [
      home(9, "Can you build custom websites, apps or software?", "Yes. We work on digital experiences ranging from professional websites and ecommerce stores to web applications and other custom digital products, depending on project requirements."),
      home(10, "What kind of AI automation can you build?", "We build AI agents and automated workflows for tasks such as customer support, lead qualification, follow-ups, appointment booking, business processes and system integrations. The right solution depends on your needs."),
      home(11, "Do you provide support after a project is completed?", "Yes. Ongoing support, maintenance and improvements can be discussed and included in an agreed service arrangement, depending on the project."),
      home(12, "How do I know which solution is right for me?", "You don’t need to figure everything out before contacting us. We’ll learn about your goals, understand your requirements and help determine the most practical approach."),
    ],
  },
];

export const generalFaqs = faqGroups.flatMap((g) => g.faqs);

/** Homepage order: these four show first, the rest open with "View more questions". */
const PREVIEW = [2, 5, 6, 7];
export const homeFaqs: Faq[] = [
  ...PREVIEW.flatMap((n) => generalFaqs.filter((f) => f.sortOrder === n)),
  ...generalFaqs.filter((f) => !PREVIEW.includes(f.sortOrder)),
];

/** Extra details only the site assistant uses. */
export const assistantFaqs: Faq[] = [
  home(102, "How does the project process work?", "We move through five stages: Discover, Strategize, Create, Refine, and Launch & Grow. You review the work at agreed checkpoints along the way."),
  home(106, "What information do I need to provide?", "A short summary of your goals is enough to start. Your logo, brand assets, existing content and examples you like all help if you have them."),
  home(107, "Can you work with an existing website?", "Yes. We can improve, optimize or redesign an existing website once we understand how it is built and what it needs to do."),
  home(108, "Do you offer ongoing marketing services?", "Yes. Digital marketing and paid advertising can run as ongoing work, with channels and reporting agreed in your proposal."),
  home(112, "Do you offer monthly packages?", "Yes. Each service has Starter, Growth and Professional monthly packages, shown on its page. They run month to month and can be cancelled with 30 days’ written notice, unless your proposal says otherwise."),
];

export function getFaqs(serviceSlug?: string): Faq[] {
  return faqs.filter((f) => f.serviceSlug === serviceSlug).sort((a, b) => a.sortOrder - b.sortOrder);
}
