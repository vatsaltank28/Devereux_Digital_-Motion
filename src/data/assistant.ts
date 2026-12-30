import { assistantFaqs, faqs, generalFaqs } from "./faqs";
import { editsSite } from "./included";
import { getPricing } from "./pricing";
import { getService } from "./services";
import { site } from "@/lib/site";
import type { Answer, AssistantLink, Knowledge, ServiceEntry, Topic } from "@/lib/assistant/engine";

/**
 * Everything the site assistant may say. Facts come from the published pages: prices from pricing.ts, service
 * copy from services.ts, policies from faqs.ts and the Terms page. Edit the wording here; run
 * `npm run test:assistant` afterwards. Every suggestion must lead to a real answer, which the test checks.
 */

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

const { email, phone, whatsapp, discord } = site.contact;
const link = {
  contact: { label: "Open the enquiry form", href: "/contact" },
  services: { label: "View all services", href: "/services" },
  work: { label: "View our work", href: "/work" },
  call: { label: "Book a free call", href: site.bookingUrl },
  terms: { label: "Read our terms", href: "/terms" },
  privacy: { label: "Privacy Policy", href: "/privacy" },
} satisfies Record<string, AssistantLink>;
const direct: AssistantLink[] = [
  ...(whatsapp ? [{ label: "WhatsApp", href: whatsapp }] : []),
  ...(email ? [{ label: "Email us", href: `mailto:${email}` }] : []),
  ...(phone ? [{ label: "Call us", href: `tel:${phone.replace(/\s+/g, "")}` }] : []),
];

const ALIASES: [slug: string, aliases: string[]][] = [
  ["web-design-development", ["website", "web design", "web development", "web developer", "webpage", "landing page", "redesign", "wordpress", "web app"]],
  ["ecommerce-solutions", ["ecommerce", "online store", "online shop", "shopify", "woocommerce", "store", "sell online", "sell products"]],
  ["ai-business-solutions", ["ai", "automation", "automate", "chatbot", "crm", "workflow", "ai agent", "voice assistant"]],
  ["digital-marketing", ["digital marketing", "digital sales", "marketing", "seo", "social media", "content marketing", "email marketing", "followers"]],
  ["paid-advertising", ["paid advertising", "advertising", "ads", "google ads", "facebook ads", "meta ads", "tiktok ads", "ppc", "campaign", "ad budget"]],
  ["branding-creative-design", ["branding", "brand", "logo", "graphic design", "brand identity", "flyer", "business card", "rebrand"]],
  ["video-content", ["video", "video editing", "reels", "youtube", "short form", "motion graphics", "editing", "thumbnail"]],
];

const services: ServiceEntry[] = ALIASES.flatMap(([slug, aliases]) => {
  const s = getService(slug);
  if (!s) return [];
  const p = getPricing(slug);
  const answer: Answer = {
    text: [
      `Certainly. ${s.title}: ${s.shortDescription}`,
      ...(p ? [`${p.starting.label} projects start from ${usd(p.starting.price)}, and the final price is confirmed in your proposal.`] : []),
    ],
    links: [
      { label: `View ${s.shortTitle}`, href: `/services/${slug}` },
      ...(slug === "video-content" ? [{ label: `Visit ${editsSite.name}`, href: editsSite.url }] : []),
      { label: "Start this project", href: `/contact?service=${slug}` },
    ],
    suggestions: [`How much does ${s.shortTitle} cost?`, ...faqs.filter((f) => f.serviceSlug === slug).slice(0, 2).map((f) => f.question)],
  };
  return [{ slug, aliases, answer }];
});

function priceFor(slug: string): Answer | null {
  const p = getPricing(slug);
  const s = getService(slug);
  if (!p || !s) return null;
  return {
    text: [
      `${s.title} starts from ${usd(p.starting.price)} (${p.starting.label}).`,
      `Monthly packages: ${p.monthly.map((m) => `${m.name} ${usd(m.price)}`).join(", ")} per month.`,
      [p.scopeNote, p.separateCosts].filter(Boolean).join(" "),
    ],
    links: [
      { label: "Compare packages", href: `/services/${slug}#pricing` },
      { label: "Request a quote", href: `/contact?service=${slug}` },
    ],
    suggestions: ["How do payments work?", "Can I cancel a monthly package?"],
  };
}

const topics: Topic[] = [
  // ── Courtesy ────────────────────────────────────────────────────────────
  {
    id: "greeting",
    terms: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "greetings", "namaste"],
    answer: {
      text: ["Hello, and thank you for visiting Devereux Digitals. It is a pleasure to have you here. How may we help you today?"],
      suggestions: ["What services do you offer?", "How much does it cost?", "Help me find a page"],
    },
  },
  {
    id: "thanks",
    terms: ["thanks", "thank you", "thankyou", "appreciate", "great help", "perfect"],
    answer: { text: ["You are most welcome. If there is anything else we can help with, please ask at any time."] },
  },
  {
    id: "goodbye",
    terms: ["bye", "goodbye", "see you later", "no thanks"],
    answer: { text: ["Thank you for your time. We wish you a wonderful day and hope to hear from you soon."] },
  },
  {
    id: "about-assistant",
    terms: ["who are you", "are you human", "are you real", "are you robot", "robot", "are you bot", "your name"],
    answer: {
      text: ["I am the Devereux Digitals assistant. I can guide you around this website and answer common questions. For anything more detailed, our team will be glad to help you personally."],
      links: direct,
      suggestions: ["What can you help me with?", "What services do you offer?"],
    },
  },
  {
    id: "capabilities",
    terms: ["what can you help", "what can you do", "what can i ask", "help", "help me", "assist", "confused", "lost", "stuck"],
    answer: {
      text: ["Of course. I can help you find a page, explain our services and prices, guide you through starting a project, or help if something on the website is not working."],
      suggestions: ["Help me find a page", "How much does it cost?", "How do I start a project?", "The form is not working"],
    },
  },

  // ── Finding the way around ──────────────────────────────────────────────
  {
    id: "navigate",
    terms: ["find page", "help find page", "which page", "navigate", "navigation", "menu", "where menu", "sitemap", "pages", "look around", "go back", "browse"],
    answer: {
      text: ["Gladly. Here are the main pages. On a phone, you can also open the menu at the top right of any page."],
      links: [
        { label: "Home", href: "/" },
        { label: "Services", href: "/services" },
        { label: "Case Studies", href: "/work" },
        { label: "Resources", href: "/resources" },
        { label: "Pricing", href: "/pricing" },
        { label: "Meet the Team", href: "/team" },
        { label: "AI Agents & Business Automation", href: "/services/ai-business-solutions" },
        { label: "FAQs", href: "/faq" },
        { label: "Careers & Partners", href: "/careers" },
        { label: "Contact", href: "/contact" },
      ],
    },
  },
  {
    id: "home",
    terms: ["home", "homepage", "home page", "main page"],
    answer: { text: ["Certainly. You can return to our homepage here, or select the logo at the top of any page."], links: [{ label: "Go to homepage", href: "/" }] },
  },
  {
    id: "services",
    terms: ["services", "service", "what services offer", "what do you do", "offer", "what you provide", "solutions", "provide"],
    answer: {
      text: ["We offer seven services. You are welcome to choose one or combine several. Which would you like to explore?"],
      links: [...services.map((s) => ({ label: getService(s.slug)!.shortTitle, href: `/services/${s.slug}` })), link.services],
      suggestions: ["How much does it cost?", "How do I start a project?"],
    },
  },
  {
    id: "work",
    terms: ["work", "portfolio", "projects", "case study", "case studies", "examples", "previous work", "past work", "see your work", "samples", "clients", "view your work"],
    answer: {
      text: ["With pleasure. Our case studies page shows client projects and case studies, and you can filter them by category."],
      links: [
        link.work,
        { label: "Websites", href: "/work?category=web" },
        { label: "Ecommerce", href: "/work?category=ecommerce" },
        { label: "Marketing", href: "/work?category=marketing" },
        { label: "Branding", href: "/work?category=branding" },
      ],
    },
  },
  {
    id: "reviews",
    terms: ["reviews", "review", "testimonials", "feedback from clients", "trust", "rating", "legit", "client reviews"],
    answer: { text: ["Thank you for asking. You can read client reviews on our reviews page. Each one links to the original on Facebook or Trustpilot."], links: [{ label: "Read client reviews", href: "/reviews" }, link.work] },
  },
  {
    id: "insights",
    terms: ["insights", "blog", "articles", "article", "guides", "guide", "resources", "tips", "read guides"],
    answer: { text: ["Our Resources section has insights, step by step guides and FAQs on websites, ecommerce, software and automation."], links: [{ label: "Insights", href: "/insights" }, { label: "Guides", href: "/guides" }, { label: "FAQs", href: "/faq" }] },
  },
  {
    id: "about",
    terms: ["about us", "about you", "about devereux", "about company", "about page", "founder", "ceo", "owner", "team", "company", "agency", "who is behind"],
    answer: { text: ["Devereux Digitals is a digital solutions agency for businesses, brands, creators and digital platforms. Our team page introduces the founder and the standards we work to."], links: [{ label: "Meet the team", href: "/team" }, link.work] },
  },
  {
    id: "careers",
    terms: ["career", "careers", "job", "jobs", "hiring", "vacancy", "internship", "work with you", "work for you", "join team", "partner", "partners", "partnership", "freelancer", "apply job"],
    answer: { text: ["Thank you for your interest in working with us. Open roles and our partner programme are coming soon. You are welcome to join the waitlist so you hear first."], links: [{ label: "Careers & Partners", href: "/careers" }] },
  },
  {
    id: "location",
    terms: ["location", "located", "address", "office", "where are you based", "based", "country", "new york"],
    answer: { text: [`We are based in ${site.location}, and we work with clients worldwide.`, "If you would like to arrange a conversation, the simplest way is to book a free call or send us a message."], links: [link.call, ...direct] },
  },

  // ── Getting things done ─────────────────────────────────────────────────
  {
    id: "pricing",
    terms: ["price", "prices", "pricing", "cost", "how much", "charge", "fee", "fees", "rate", "rates", "package", "packages", "plans", "cheap", "expensive", "affordable", "budget", "quote", "estimate"],
    answer: {
      text: [
        "Thank you for asking. These are our starting prices in US dollars:",
        services
          .flatMap((s) => {
            const p = getPricing(s.slug);
            return p ? [`${getService(s.slug)!.shortTitle}: from ${usd(p.starting.price)}`] : [];
          })
          .join("\n"),
        "The final price depends on your project and is confirmed in your proposal before any work begins.",
      ],
      links: [{ label: "Request a quote", href: "/contact" }, link.call],
      suggestions: services.slice(0, 3).map((s) => `How much does ${getService(s.slug)!.shortTitle} cost?`),
    },
    forService: priceFor,
  },
  {
    id: "start",
    terms: ["start", "start project", "begin", "get started", "hire", "hire you", "enquiry", "inquiry", "order", "new project", "work together", "next step", "sign up"],
    answer: {
      text: [
        "We would be delighted to hear about your project. The enquiry form takes about two minutes:",
        "1. Choose the service you need.\n2. Share your goals, timeline and contact details.\n3. We reply within one business day.",
        "There is no obligation at any stage.",
      ],
      links: [link.contact, link.call],
      suggestions: ["What information do I need to provide?", "How do payments work?"],
    },
    forService: (slug) => ({
      text: ["We would be delighted to hear about your project. I can open the enquiry form with this service already selected. It takes about two minutes, and we reply within one business day."],
      links: [{ label: `Start a ${getService(slug)?.shortTitle ?? "new"} project`, href: `/contact?service=${slug}` }, link.call],
      suggestions: ["What information do I need to provide?", "How do payments work?"],
    }),
  },
  {
    id: "call",
    terms: ["audit", "free call", "free audit", "book", "booking", "book call", "book audit", "call", "appointment", "schedule", "meeting", "consultation", "calendly", "demo", "free consultation"],
    answer: {
      text: ["Certainly. We offer a free 15 minute call about your website, marketing and growth. Choose a time that suits you on our booking page. There is no obligation."],
      links: [link.call],
      suggestions: ["The booking page is not opening", "How do I start a project?"],
    },
  },
  {
    id: "contact",
    terms: ["contact", "contact you", "contact page", "email", "phone", "phone number", "number", "whatsapp", "discord", "message you", "talk to someone", "talk human", "speak human", "speak someone", "real person", "human", "support", "reach you", "talk team", "customer service"],
    answer: {
      text: ["Our team will be glad to speak with you. Please choose whichever is most convenient:", [email && `Email: ${email}`, phone && `Phone: ${phone}`].filter(Boolean).join("\n")],
      links: [...direct, ...(discord ? [{ label: "Discord", href: discord }] : []), { label: "Contact page", href: "/contact" }],
    },
  },
  {
    id: "response-time",
    terms: ["reply", "respond", "response", "response time", "when hear back", "hear back", "no reply", "not reply", "still waiting", "waiting reply", "open hours", "hours"],
    answer: {
      text: ["We reply to enquiries within one business day. If you have been waiting longer, please accept our apologies and message us directly so we can look into it straight away."],
      links: direct,
    },
  },
  {
    id: "timeline",
    terms: ["how long", "how long take", "timeline", "deadline", "duration", "how fast", "turnaround", "delivery time", "how many days", "how many weeks", "urgent", "urgent project", "rush"],
    answer: {
      text: ["It depends on the scope and on how quickly feedback and content arrive. We confirm a realistic schedule in your written proposal before work begins. If you have a fixed date, please mention it in your enquiry."],
      links: [link.contact],
    },
  },
  {
    id: "process",
    terms: ["process", "how it works", "how do you work", "steps", "stages", "project process"],
    answer: {
      text: ["We work in five stages: Discover, Strategize, Create, Refine, and Launch & Grow. You review the work at agreed checkpoints along the way."],
      suggestions: ["How do I start a project?", "How many revisions are included?"],
    },
  },

  // ── Policies (Terms page) ───────────────────────────────────────────────
  {
    id: "payment",
    terms: ["pay", "payment", "payments", "deposit", "invoice", "billing", "how payments work", "instalment", "installment", "payment method", "upfront"],
    answer: {
      text: [
        "One off projects begin with a deposit, stated in your proposal, and the balance is due on completion. Monthly packages are billed in advance at the start of each cycle.",
        "Payment methods are listed on your invoice.",
      ],
      links: [link.terms],
      suggestions: ["What is your refund policy?", "Can I cancel a monthly package?"],
    },
  },
  {
    id: "refund",
    terms: ["refund", "refunds", "refund policy", "money back", "refundable"],
    answer: {
      text: ["Deposits are nonrefundable once work has commenced, and monthly packages already billed are nonrefundable for that billing period. Where a refund is agreed, it is confirmed in writing and returned to the original payment method."],
      links: [link.terms, ...direct.slice(0, 2)],
    },
  },
  {
    id: "cancel",
    terms: ["cancel", "cancellation", "cancel monthly package", "cancel package", "cancel subscription", "stop package", "contract length", "minimum term"],
    answer: {
      text: ["Yes. Monthly packages continue month to month. Please give at least 30 days’ written notice by email, unless your proposal states a different notice period or minimum term."],
      links: [link.terms, ...(email ? [{ label: "Email us", href: `mailto:${email}` }] : [])],
    },
  },
  {
    id: "revisions",
    terms: ["revision", "revisions", "changes", "how many revisions", "revisions included", "edits included"],
    answer: { text: ["The number of revision rounds is stated in your proposal or package. Additional changes, or changes to the agreed scope, may be quoted separately."], links: [link.terms] },
  },
  {
    id: "ownership",
    terms: ["own", "ownership", "copyright", "who owns", "rights", "source files"],
    answer: { text: ["Once your project is paid in full, ownership of the final deliverables created for you transfers to you. Third party assets, such as fonts, stock media and plugins, remain under their own licences."], links: [link.terms] },
  },
  {
    id: "guarantee",
    terms: ["guarantee", "guaranteed", "promise", "results", "guarantee results", "guarantee sales"],
    answer: { text: ["We work hard to deliver measurable outcomes, but rankings, traffic and sales depend on factors outside any agency’s control, so we do not guarantee specific results. We do commit to a clear plan and honest reporting."], links: [link.work] },
  },
  {
    id: "maintenance",
    terms: ["maintenance", "maintain", "after launch", "aftercare", "ongoing support", "updates after"],
    answer: {
      text: ["Yes. We offer monthly packages covering maintenance, updates and support after launch. The details are agreed in your proposal."],
      links: [{ label: "View website packages", href: "/services/web-design-development#pricing" }],
    },
  },
  {
    id: "privacy",
    terms: ["privacy", "privacy policy", "my data", "personal data", "data", "gdpr", "data safe", "do you store chat", "personal information", "secure"],
    answer: {
      text: ["Your privacy matters to us. What you type in this chat stays in your browser and is not saved or sent to us. Details you submit through our forms are used to respond to your enquiry, as explained in our Privacy Policy."],
      links: [link.privacy],
    },
  },
  { id: "terms", terms: ["terms", "terms conditions", "legal", "conditions"], answer: { text: ["You can read our full Terms & Conditions here."], links: [link.terms, link.privacy] } },

  // ── Difficulties on the website ─────────────────────────────────────────
  {
    id: "form-help",
    terms: ["form", "form not", "form not working", "not submit", "not send", "form error", "submit", "submit form", "enquiry not", "form problem", "form stuck", "not submit form", "not send enquiry"],
    answer: {
      text: [
        "I am sorry for the trouble. Please check the following:",
        "• At least one service, a timeline and a contact preference are chosen.\n• The message is 30 characters or longer.\n• A phone number is added if you chose a call or WhatsApp.\n• The consent box is ticked.",
        "Anything missing is marked in red. If it still does not send, please message us directly and we will take your details from there.",
      ],
      links: [link.contact, ...direct.slice(0, 2)],
    },
  },
  {
    id: "confirmation-help",
    terms: ["did you receive", "received my", "confirmation", "no confirmation", "enquiry received", "did it send", "did my form send"],
    answer: {
      text: ["When an enquiry is sent, the form is replaced by the message “Your enquiry has been received.”. If you saw it, we have your details and will reply within one business day. If not, please send it again or message us directly."],
      links: [link.contact, ...direct.slice(0, 2)],
    },
  },
  {
    id: "booking-help",
    terms: ["booking page not opening", "booking form not opening", "booking not", "calendly not", "book not", "not book", "booking problem", "booking error", "audit not", "no slots"],
    answer: {
      text: ["I am sorry about that. Please refresh the page and try the button below again. If it still does not open, message us directly and we will arrange a time for you."],
      links: [link.call, ...direct.slice(0, 2)],
    },
  },
  {
    id: "loading-help",
    terms: [
      "not load", "page not load", "slow", "website slow", "blank", "blank page", "broken", "bug", "glitch", "not work", "error", "page error", "not open", "page not found", "404", "crash", "freeze", "frozen",
      "problem website", "issue website", "video not play", "images not load", "image not show", "button not work", "link not work", "lag", "not see",
    ],
    answer: {
      text: [
        "I am sorry for the inconvenience. These steps resolve most issues:",
        "1. Refresh the page.\n2. Check your internet connection.\n3. Update your browser, or try another one.\n4. Turn off any ad blocker for this site.",
        "If it continues, please tell us which page you were on and we will look into it.",
      ],
      links: direct.slice(0, 2),
      suggestions: ["Help me find a page", "The form is not working"],
    },
  },
  {
    id: "theme-help",
    terms: ["dark mode", "light mode", "dark", "theme", "too bright", "too dark", "change theme", "change colour", "change color", "switch theme", "night mode"],
    answer: { text: ["You can switch between light and dark with the sun and moon button at the top of every page, or I can change it for you now."], action: { label: "Switch theme", run: "toggle-theme" } },
  },
  {
    id: "motion-help",
    terms: ["animation", "animations", "turn off animation", "snow", "stop snow", "motion", "moving", "distracting", "dizzy"],
    answer: { text: ["If you prefer less movement, please turn on “Reduce motion” in your device’s accessibility settings. This website respects it and will stop its animations, including the falling snow."] },
  },
  {
    id: "readability-help",
    terms: ["text small", "text too small", "font size", "not read", "zoom", "bigger text", "accessibility", "hard read", "larger text"],
    answer: { text: ["To enlarge the text, press Ctrl and + on Windows, or Command and + on a Mac. On a phone, pinch to zoom or raise the text size in your browser settings. The light and dark themes may also help."], action: { label: "Switch theme", run: "toggle-theme" } },
  },
  {
    id: "cookie-help",
    terms: ["cookie", "cookies", "cookie settings", "change cookies", "consent", "tracking"],
    answer: { text: ["You can change your cookie choices at any time. I can open the settings for you now."], action: { label: "Open cookie settings", run: "cookie-settings" }, links: [link.privacy] },
  },
  {
    id: "language-help",
    terms: ["language", "translate", "translation", "hindi", "spanish", "french", "arabic", "another language"],
    answer: { text: ["This website is currently in English. Most browsers can translate it: open the browser menu and choose “Translate”."] },
  },
  {
    id: "complaint",
    terms: ["complaint", "complain", "unhappy", "disappointed", "bad service", "bad experience", "not happy", "not satisfied", "manager"],
    answer: { text: ["I am sorry to hear this, and thank you for telling us. Please contact our team directly so a person can look into it and put things right."], links: direct },
  },
  {
    id: "unkind",
    terms: ["stupid", "idiot", "useless", "shut up", "dumb", "fuck", "shit"],
    answer: { text: ["I am sorry that I have not been more helpful. Our team would be glad to assist you personally."], links: direct, suggestions: ["Help me find a page", "What can you help me with?"] },
  },
  {
    id: "discount",
    terms: ["discount", "offer code", "coupon", "promo code", "negotiate", "deal"],
    answer: { text: ["Our published prices are starting points, and each proposal is shaped around your goals and budget. Please share your budget with us and we will suggest the best approach."], links: [link.contact, ...direct.slice(0, 1)] },
  },
];

// Left out: entries this file answers more fully, and general-3, which says there is no price list.
const REPLACED = new Set(["home-1", "home-2", "home-5", "home-7", "general-1", "general-3"]);

export const knowledge: Knowledge = {
  topics,
  services,
  faqs: [...generalFaqs, ...assistantFaqs, ...faqs].filter((f) => !REPLACED.has(f.id)).map(({ id, question, answer, serviceSlug }) => ({ id, question, answer, service: serviceSlug })),
  offTopic: [
    "weather", "bitcoin", "crypto", "stock market", "stock price", "recipe", "cook", "president", "prime minister", "election", "politics", "joke", "poem", "song", "lyrics",
    "movie", "football", "cricket", "world cup", "ipl", "homework", "python", "javascript", "math", "capital of", "horoscope", "girlfriend", "boyfriend", "love you", "marry", "dating",
    "doctor", "medicine", "lawyer", "religion", "god", "chatgpt", "game", "flight", "hotel", "restaurant", "news", "essay", "exam",
  ],
  fallback: {
    text: ["Thank you for your question. I am only able to assist with Devereux Digitals, our services and this website, so I would not want to give you an unreliable answer.", "Here are some questions I can help with:"],
    suggestions: ["What services do you offer?", "How much does it cost?", "How do I start a project?", "Can I see your work?", "Help me find a page", "How can I contact you?"],
  },
};

export const serviceFromPath = (path: string): string | undefined => {
  const slug = /^\/services\/([^/]+)/.exec(path)?.[1];
  return services.some((s) => s.slug === slug) ? slug : undefined;
};

/** Opening chips, chosen for the page the visitor is on. */
export function startersFor(path: string): string[] {
  const slug = serviceFromPath(path);
  if (slug) return services.find((s) => s.slug === slug)!.answer.suggestions ?? [];
  if (path === "/contact") return ["What information do I need to provide?", "When will I hear back?", "The form is not working"];
  if (path.startsWith("/work")) return ["How do I start a project?", "How much does it cost?", "Where can I find your reviews?"];
  return ["What services do you offer?", "How much does it cost?", "Book a free call", "Help me find a page"];
}
