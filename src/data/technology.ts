/**
 * Technology & Tools page. Only platforms the agency actually works with: verified in project
 * code and portfolio data, or confirmed by the client. No partnership or endorsement is implied.
 */
export interface ToolCategory {
  id: string;
  title: string;
  role: string;
  tools: { name: string; abbr: string; note: string }[];
}

export const toolCategories: ToolCategory[] = [
  {
    id: "web",
    title: "Web development & infrastructure",
    role: "Fast, accessible websites and stores on platforms that are reliable to run and easy to manage after launch.",
    tools: [
      { name: "Next.js", abbr: "Nx", note: "Custom websites" },
      { name: "React", abbr: "Re", note: "Interfaces" },
      { name: "TypeScript", abbr: "TS", note: "Typed code" },
      { name: "WordPress", abbr: "WP", note: "Managed sites" },
      { name: "Webflow", abbr: "Wf", note: "Visual builds" },
      { name: "Shopify", abbr: "Sh", note: "Ecommerce" },
      { name: "Vercel", abbr: "Vc", note: "Hosting" },
      { name: "Cloudflare", abbr: "CF", note: "DNS & security" },
    ],
  },
  {
    id: "ai",
    title: "AI & automation",
    role: "Practical automation and AI integrations that remove repetitive work and connect the tools a team already uses.",
    tools: [
      { name: "OpenAI", abbr: "OAI", note: "AI integrations" },
      { name: "n8n", abbr: "n8n", note: "Workflows" },
      { name: "Make", abbr: "Mk", note: "Workflows" },
      { name: "Zapier", abbr: "Zp", note: "App connections" },
    ],
  },
  {
    id: "marketing",
    title: "Marketing & analytics",
    role: "Campaigns, tracking and reporting, so every decision is based on what is actually happening.",
    tools: [
      { name: "Google Ads", abbr: "GAd", note: "Search & display" },
      { name: "Meta Ads", abbr: "Meta", note: "Social campaigns" },
      { name: "Google Analytics", abbr: "GA4", note: "Measurement" },
      { name: "Search Console", abbr: "GSC", note: "Search visibility" },
      { name: "Klaviyo", abbr: "Kl", note: "Email & SMS" },
    ],
  },
  {
    id: "creative",
    title: "Creative & design",
    role: "Brand, interface and motion work, from first concept to finished assets and video.",
    tools: [
      { name: "Figma", abbr: "Fg", note: "Interface design" },
      { name: "Photoshop", abbr: "Ps", note: "Image editing" },
      { name: "Illustrator", abbr: "Ai", note: "Vector & brand" },
      { name: "After Effects", abbr: "Ae", note: "Motion graphics" },
      { name: "Premiere Pro", abbr: "Pr", note: "Video editing" },
    ],
  },
];
