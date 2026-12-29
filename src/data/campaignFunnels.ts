import { marketingCaseStudies } from "./marketingCaseStudies";

type Slug = keyof typeof marketingCaseStudies;

/** Stages in order: the metric's own label in marketingCaseStudies.ts, what people did, and the work behind it. */
const STAGES: Record<Slug, [metric: string, did: string, work: string][]> = {
  nexora: [
    ["Impressions", "saw an ad", "Google Search ads reached people already looking for productivity software, and Meta introduced Nexora to new audiences."],
    ["Ad clicks", "clicked an ad", "Hooks, demos and offers were tested side by side, and most of the budget moved to the ads that won."],
    ["Website sessions", "reached the website", "Landing page messaging was rewritten to match the ad that brought each visitor."],
    ["New registrations", "registered", "The sign up flow was cut from five steps to two."],
    ["Activated users", "became active users", "Onboarding emails helped new users get started in the product."],
    ["New paying customers", "became paying customers", "Trial to paid retargeting and in app nudges turned active users into subscribers."],
  ],
  aurelle: [
    ["Impressions", "saw an ad", "Product videos and carousels were built around the three skin concerns that drove purchases."],
    ["Ad clicks", "clicked an ad", "Broad, lookalike and interest audiences were tested, then the budget went to the two strongest videos."],
    ["Website sessions", "reached the store", "Product information and the route to checkout were made clearer."],
    ["Orders generated", "placed an order", "Dynamic retargeting brought shoppers back, and a routine bundle raised the value of each order."],
  ],
  "vortex-hub": [
    ["Campaign impressions", "saw a clip or placement", "Short clips showed events, giveaways and community moments instead of a bare invite link."],
    ["Promotion link clicks", "clicked through", "Gaming creators on TikTok and YouTube introduced the server to their own audiences."],
    ["Landing page visits", "reached the invite page", "The page explained the activities and benefits before asking anyone to join."],
    ["New members acquired", "joined the server", "The pitch was shaped around the games and creators the audience already followed."],
    ["Activated members", "became active", "Onboarding was rebuilt with role picking and a welcome quest."],
    ["Members retained at day 30", "were still there a month later", "Weekly events gave members a reason to come back."],
  ],
  "stratford-consulting": [
    ["Impressions", "saw a search ad", "Ads appeared on search terms that decision makers use when they are looking for a consultant."],
    ["Ad clicks", "clicked an ad", "Low quality keywords were cut, so clicks came from more relevant searches."],
    ["Website sessions", "reached the website", "Four service pages answered the searches directly."],
    ["Business enquiries", "sent an enquiry", "Each page had clear pricing cues and a 60 second enquiry form."],
    ["Qualified leads", "qualified", "Lead scoring and call tracking showed which enquiries were worth an adviser’s time."],
    ["Consultations booked", "booked a consultation", "Same day follow up and booking automation kept good leads warm."],
    ["New clients acquired", "became clients", "Results were traced back to the search terms that produced them."],
  ],
};

export interface FunnelStage { label: string; value: string; did: string; work: string; /** Percent of the stage before. Null for the first. */ rate: number | null }

/** "2.4M" and "86,400" as numbers. */
export const amount = (v: string) => Number(v.replace(/[,+$]/g, "").replace(/[KM]$/, "")) * (v.endsWith("M") ? 1e6 : v.endsWith("K") ? 1e3 : 1);

/** Reads every figure from the case study itself, so the funnel can never disagree with the page. */
export function campaignFunnel(slug: string): FunnelStage[] {
  if (!(slug in STAGES)) return [];
  const cs = marketingCaseStudies[slug as Slug];
  const metrics = [...cs.tiles, ...cs.moreMetrics];
  let before = 0;
  return STAGES[slug as Slug].map(([label, did, work]) => {
    const metric = metrics.find((m) => m.label === label);
    if (!metric) throw new Error(`${slug} has no metric called "${label}"`);
    const n = amount(metric.value);
    const rate = before ? (n / before) * 100 : null;
    before = n;
    return { label, value: metric.value, did, work, rate };
  });
}
