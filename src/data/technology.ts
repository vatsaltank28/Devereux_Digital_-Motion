/**
 * Technology & Tools page. Only platforms the agency actually works with: verified in project
 * code and portfolio data, or confirmed by the client. No partnership or endorsement is implied.
 */
export interface ToolCategory {
  id: string;
  title: string;
  role: string;
  /** logo: official brand mark in /public/tools, in brand colours. mono: black marks drawn in the text colour so they stay visible in dark mode. abbr: fallback text. */
  tools: { name: string; logo?: string; mono?: boolean; abbr: string; note: string }[];
}

export const toolCategories: ToolCategory[] = [
  {
    id: "web",
    title: "Web development & infrastructure",
    role: "Fast, accessible websites and stores on platforms that are reliable to run and easy to manage after launch.",
    tools: [
      { name: "Next.js", logo: "/tools/nextdotjs.svg", mono: true, abbr: "Nx", note: "Custom websites" },
      { name: "React", logo: "/tools/react.svg", abbr: "Re", note: "Interfaces" },
      { name: "TypeScript", logo: "/tools/typescript.svg", abbr: "TS", note: "Typed code" },
      { name: "WordPress", logo: "/tools/wordpress.svg", abbr: "WP", note: "Managed sites" },
      { name: "Webflow", logo: "/tools/webflow.svg", abbr: "Wf", note: "Visual builds" },
      { name: "Shopify", logo: "/tools/shopify.svg", abbr: "Sh", note: "Ecommerce" },
      { name: "Vercel", logo: "/tools/vercel.svg", mono: true, abbr: "Vc", note: "Hosting" },
      { name: "Cloudflare", logo: "/tools/cloudflare.svg", abbr: "CF", note: "DNS & security" },
    ],
  },
  {
    id: "ai",
    title: "AI & automation",
    role: "Practical automation and AI integrations that remove repetitive work and connect the tools a team already uses.",
    tools: [
      { name: "OpenAI", logo: "/tools/openai.svg", abbr: "OAI", note: "AI integrations" },
      { name: "n8n", logo: "/tools/n8n.svg", abbr: "n8n", note: "Workflows" },
      { name: "Make", logo: "/tools/make.svg", abbr: "Mk", note: "Workflows" },
      { name: "Zapier", logo: "/tools/zapier-mark.png", abbr: "Zp", note: "App connections" },
    ],
  },
  {
    id: "marketing",
    title: "Marketing & analytics",
    role: "Campaigns, tracking and reporting, so every decision is based on what is actually happening.",
    tools: [
      { name: "Google Ads", logo: "/tools/googleads.svg", abbr: "GAd", note: "Search & display" },
      { name: "Meta Ads", logo: "/tools/meta.svg", abbr: "Meta", note: "Social campaigns" },
      { name: "Google Analytics", logo: "/tools/googleanalytics.svg", abbr: "GA4", note: "Measurement" },
      { name: "Search Console", logo: "/tools/googlesearchconsole.svg", abbr: "GSC", note: "Search visibility" },
      { name: "Klaviyo", logo: "/tools/klaviyo.png", abbr: "Kl", note: "Email & SMS" },
    ],
  },
  {
    id: "creative",
    title: "Creative & design",
    role: "Brand, interface and motion work, from first concept to finished assets and video.",
    tools: [
      { name: "Figma", logo: "/tools/figma.svg", abbr: "Fg", note: "Interface design" },
      { name: "Photoshop", logo: "/tools/adobephotoshop.svg", abbr: "Ps", note: "Image editing" },
      { name: "Illustrator", logo: "/tools/adobeillustrator.svg", abbr: "Ai", note: "Vector & brand" },
      { name: "After Effects", logo: "/tools/adobeaftereffects.svg", abbr: "Ae", note: "Motion graphics" },
      { name: "Premiere Pro", logo: "/tools/adobepremierepro.svg", abbr: "Pr", note: "Video editing" },
    ],
  },
];
