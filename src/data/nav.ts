import { aiPillars } from "./aiAutomation";
import { solutionLinks } from "./aiSolutions";

/** Menu subtitle overrides (otherwise the service's bestFor line is shown). */
export const navDesc: Record<string, string> = {
};

const AI_SLUG = "ai-business-solutions";

/** Service groups in the Services menus and footer. AI Agents & Business Automation has its own menu, so it is not repeated here. */
export const serviceGroups: { title: string; slugs: string[] }[] = [
  { title: "Win customers online", slugs: ["web-design-development", "ecommerce-solutions"] },
  { title: "Get more Leads, Sales and Bookings", slugs: ["digital-marketing", "paid-advertising"] },
  { title: "Grow your brand", slugs: ["branding-creative-design", "video-content"] },
];

/** Resources menu (header, phone menu and footer). */
export const resourceLinks = [
  { title: "Guides", desc: "Step by step help for planning and building.", href: "/guides" },
  { title: "Insights", desc: "Practical ideas on AI, websites and growth.", href: "/insights" },
  { title: "FAQs", desc: "Clear answers before we get started.", href: "/faq" },
];

/** AI menu, arranged in the same three groups as the AI Agents & Business Automation page. */
export const aiMenuGroups = aiPillars.map((g) => ({
  title: g.title,
  items: g.solutions.flatMap((slug) => solutionLinks.filter((s) => s.slug === slug)),
}));

/** All seven services, for pages that present the complete offering. */
export const allServiceGroups = serviceGroups.map((g, i) => (i === 0 ? { ...g, slugs: [AI_SLUG, ...g.slugs] } : g));
