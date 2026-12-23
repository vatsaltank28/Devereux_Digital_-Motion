/**
 * Global site configuration.
 *
 * Anything the client has not yet approved is read from environment variables and is
 * `null` when absent, components omit empty values instead of inventing contact details.
 * See `.env.example` and the README content checklist.
 */

const clean = (value: string | undefined): string | null => {
  const v = value?.trim();
  return v ? v : null;
};

export const site = {
  name: "Devereux Digitals",
  /** Confirm legal entity name + brand capitalisation with the client (PRD §18). */
  legalName: "Devereux Digitals" as string | null,
  tagline: "A Digital Solutions Agency for Businesses, Brands, Creators & Digital Platforms.",
  description:
    "Devereux Digitals helps businesses, brands, creators and startups automate operations, build powerful websites and grow their digital presence through innovative AI solutions and strategic digital services.",
  /** Production domain for canonicals, sitemap, robots, social and structured data. Deliberately not host-derived. */
  url: "https://devereuxdigitals.com",
  locale: "en",
  contact: {
    email: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL) ?? "contact@devereuxdigitals.com",
    phone: clean(process.env.NEXT_PUBLIC_CONTACT_PHONE) ?? "+1 716 363 9707",
    whatsapp: clean(process.env.NEXT_PUBLIC_WHATSAPP_URL) ?? "https://wa.me/17163639707",
    discord: clean(process.env.NEXT_PUBLIC_DISCORD_URL) ?? "https://discord.com/users/1323213896240205845",
    /** City only: the business has no physical address yet. */
    address: "New York, United States" as string | null,
  },
  /**
   * Every audit call to action opens the request form (AuditDialog), which emails the details to us.
   * This address is the fallback for new tabs and visitors without JavaScript.
   */
  auditHref: "/contact#book-audit",
  /** Shown in the footer. */
  location: "New York, United States",
  social: [
    { label: "Facebook", href: clean(process.env.NEXT_PUBLIC_FACEBOOK_URL) ?? "https://www.facebook.com/share/1M8XFMZTkR/?mibextid=wwXIfr" },
    { label: "TikTok", href: clean(process.env.NEXT_PUBLIC_TIKTOK_URL) ?? "https://www.tiktok.com/@devereux_digital_hub" },
    { label: "LinkedIn", href: clean(process.env.NEXT_PUBLIC_LINKEDIN_URL) },
    { label: "Instagram", href: clean(process.env.NEXT_PUBLIC_INSTAGRAM_URL) },
    { label: "X", href: clean(process.env.NEXT_PUBLIC_X_URL) },
    { label: "Behance", href: clean(process.env.NEXT_PUBLIC_BEHANCE_URL) },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href)),
} as const;

export interface NavItem {
  label: string;
  href: string;
}

/** Pages grouped under "About Us" in the menus. */
export const aboutNav: (NavItem & { desc: string })[] = [
  { label: "Our Agency", href: "/about", desc: "Who we are and how we work." },
  { label: "Meet the Team", href: "/about#team", desc: "The people behind the work." },
  { label: "Reviews", href: "/reviews", desc: "What clients say about working with us." },
  { label: "Careers & Partners", href: "/careers", desc: "Join us or partner with us." },
];

/** Short name of the unified AI offering, used in every menu, breadcrumb and footer. */
export const AI_NAV_LABEL = "AI Agents & Business Automation";
/** Full name, used as the page heading and in titles. */
export const AI_FULL_LABEL = "AI Agents & Business Automation";

/** Primary navigation (client reference: Home, Services, About Us, Contact, Work added per PRD §6). */
export const primaryNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: AI_NAV_LABEL, href: "/services/ai-business-solutions" },
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "Insights & Guides", href: "/insights" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const legalNav: NavItem[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export const ctaLabels = {
  startProject: "Start a Project",
  discuss: "Let’s Discuss Your Project",
  talk: "Let’s Talk",
  explore: "Explore Our Services",
  audit: "Book a Free 15 Minute Audit",
} as const;
