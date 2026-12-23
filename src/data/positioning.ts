import { AI_HUB, solutionLinks } from "./aiSolutions";
import { getService } from "./services";

export interface PositioningItem { slug: string; title: string; desc: string; href: string; cta: string }
export interface PositioningGroup {
  id: "automate" | "grow" | "build";
  title: string;
  description: string;
  /** One line naming what is inside. */
  summary: string;
  items: PositioningItem[];
  cta?: { label: string; href: string };
}

const service = (slug: string, title: string, desc: string): PositioningItem => ({
  slug, title, desc, href: `/services/${slug}`, cta: getService(slug)?.cta ?? "Explore service",
});

/** Each group has its own page. */
export const groupHref = (id: PositioningGroup["id"]) => `/what-we-do/${id}`;

/** Homepage positioning, in the client's order: Automate, Build, Grow. */
export const positioning: PositioningGroup[] = [
  {
    id: "automate",
    title: "Automate",
    description: "AI agents, intelligent systems and automated workflows that help businesses handle customer interactions, capture leads and streamline operations.",
    summary: "AI Agents & Business Automation",
    items: solutionLinks,
    cta: { label: "Explore AI Agents & Business Automation", href: AI_HUB },
  },
  {
    id: "build",
    title: "Build",
    description: "Websites and online stores that help businesses establish their digital presence and sell through their own platform.",
    summary: "Web Design & Development, Ecommerce",
    items: [
      service("web-design-development", "Web Design & Development", "A website that explains what you do and makes it easy to get in touch."),
      service("ecommerce-solutions", "Ecommerce Solutions", "An online store that is simple to shop and simple to manage."),
    ],
  },
  {
    id: "grow",
    title: "Grow",
    description: "Marketing, advertising, branding and content that help businesses reach customers, improve visibility and grow their brands.",
    summary: "Marketing, Paid Advertising, Branding, Video & Content",
    items: [
      service("digital-marketing", "Digital & Sales Marketing", "Reach the right people and turn interest into enquiries and sales."),
      service("paid-advertising", "Paid Advertising", "Put your offer in front of new customers with managed ad campaigns."),
      service("branding-creative-design", "Branding & Creative Design", "Look consistent and recognisable everywhere people find you."),
      service("video-content", "Video & Content", "Video and content made for your brand and the channels you use."),
    ],
  },
];
