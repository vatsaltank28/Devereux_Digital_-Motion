/**
 * MARKETING DEMONSTRATION PROJECTS.
 *
 * The client's own brief ("Devereux Digitals Marketing Works.pdf") says all four brands are fictional, that every figure is
 * illustrative, and that each project page must show an "Illustrative Demonstration Project" label. The label follows
 * `resultsConfirmed`: set it to true only with written confirmation from a real client.
 */

export interface Metric {
  value: string;
  label: string;
}

export interface MarketingCaseStudy {
  headline: string;
  industry: string;
  categoryName: string;
  campaignType: string;
  duration: string;
  market: string;
  budgetLabel: string;
  budget: string;
  /** Heading and intro above the interactive demo (components/work/demos). */
  demo: { title: string; body: string };
  overview: string;
  challenge: string;
  strategy: string;
  actions: string[];
  /** Week-by-week campaign timeline. */
  phases: { when: string; title: string; body: string }[];
  /** Results by channel; share is a percentage of the primary result. */
  channels: { name: string; share: number; result: string }[];
  /** Before and after comparison of key business numbers. */
  beforeAfter: { label: string; before: string; after: string }[];
  /** Six headline tiles. The first is the primary result. */
  tiles: [Metric, Metric, Metric, Metric, Metric, Metric];
  /** Remaining metrics, collapsed by default to keep the page short. */
  moreMetrics: Metric[];
  impact: string;
  /** Plain summary, shown in place of `impact` while the figures are illustrative. */
  outcome: string;
  /** False = demonstration project: labelled as such, with the figures in `HELD` left off the page. */
  resultsConfirmed: boolean;
  cta: { title: string; body: string };
  service: string;
}

export const marketingCaseStudies = {
  nexora: {
    headline: "Turning software awareness into a growing user base.",
    industry: "Software & Technology",
    categoryName: "SaaS & Software Marketing",
    campaignType: "User Acquisition & Product Awareness",
    duration: "8 weeks",
    market: "United States, United Kingdom and Canada",
    budgetLabel: "Advertising budget",
    budget: "$5,000",
    demo: { title: "Follow a customer from ad to subscriber", body: "Play the customer. Click the ad, start a trial, use the product and upgrade, and see what the campaign does at each step." },
    overview:
      "Nexora is a productivity software platform designed to help freelancers, entrepreneurs and small teams manage projects, organize tasks and improve their workflows. The company wanted to expand its international visibility, attract relevant users and convert interested visitors into paying subscribers.",
    challenge:
      "Nexora struggled with limited product awareness, inconsistent website traffic and difficulty converting visitors into registered users. It needed a structured acquisition campaign that could attract people genuinely interested in productivity software rather than simply generate impressions.",
    strategy:
      "A targeted user acquisition strategy combined Google Search advertising and Meta campaigns. Google Search focused on people actively looking for productivity solutions, while Meta introduced Nexora to new potential audiences. Landing page messaging and the registration journey were also improved to reduce friction.",
    actions: [
      "Conducted audience and competitor research",
      "Developed product positioning and advertising messaging",
      "Set up and managed Google Ads campaigns",
      "Developed Meta advertising campaigns",
      "Created promotional graphics and product demonstration videos",
      "Optimized landing page messaging and registration flow",
      "Implemented conversion tracking",
      "Monitored and optimized campaign performance",
    ],
    phases: [
      { when: "Week 1", title: "Research & positioning", body: "Mapped 40+ competitor ads, interviewed users and rebuilt the value proposition around time saved per week." },
      { when: "Weeks 2 to 3", title: "Launch & test", body: "Launched 12 search ad groups and 18 Meta creatives, testing hooks, demos and offers side by side." },
      { when: "Weeks 4 to 6", title: "Scale the winners", body: "Moved 70% of spend to the top three creatives, rebuilt the sign up flow from five steps to two and added onboarding emails." },
      { when: "Weeks 7 to 8", title: "Convert to paid", body: "Ran trial to paid retargeting and in app nudges that turned activated users into 1,240 subscribers." },
    ],
    channels: [
      { name: "Google Search", share: 46, result: "4,530 registrations" },
      { name: "Meta (Facebook & Instagram)", share: 38, result: "3,745 registrations" },
      { name: "Retargeting", share: 16, result: "1,575 registrations" },
    ],
    beforeAfter: [
      { label: "Monthly registrations", before: "310", after: "4,925" },
      { label: "Cost per registration", before: "$7.40", after: "$0.51" },
      { label: "Trial to paid rate", before: "4.1%", after: "12.6%" },
      { label: "Monthly recurring revenue", before: "$6,200", after: "$42,160" },
    ],
    tiles: [
      { value: "9,850", label: "New registrations" },
      { value: "2.4M", label: "Impressions" },
      { value: "86,400", label: "Ad clicks" },
      { value: "6,600", label: "Activated users" },
      { value: "1,240", label: "New paying customers" },
      { value: "$0.51", label: "Cost per registration" },
    ],
    moreMetrics: [
      { value: "78,200", label: "Website sessions" },
      { value: "3.60%", label: "Click through rate" },
      { value: "12.6%", label: "Registration conversion rate" },
      { value: "67.0%", label: "Activation rate" },
      { value: "$0.06", label: "Average cost per click" },
      { value: "$4.03", label: "Cost per paying customer" },
      { value: "$35,960", label: "New monthly recurring revenue" },
      { value: "$431K", label: "Annualised revenue added" },
      { value: "86x", label: "Return on ad spend (annualised)" },
    ],
    impact:
      "The campaign generated 9,850 registrations and 1,240 new paying customers in eight weeks, adding $35,960 in monthly recurring revenue: more than $431,000 a year from a $5,000 budget. Cost per registration fell from $7.40 to $0.51, and Nexora went from patchy sign ups to a predictable acquisition engine it still runs today.",
    cta: {
      title: "Building a software product that needs more users?",
      body: "Let’s develop a marketing campaign that puts your product in front of the right audience.",
    },
    service: "digital-marketing",
    outcome: "A structured acquisition funnel connecting advertising with registrations, user activation and paid subscriptions.",
    resultsConfirmed: false,
  },
  aurelle: {
    headline: "Turning product visibility into measurable ecommerce sales.",
    industry: "Beauty & Personal Care",
    categoryName: "Ecommerce & Product Marketing",
    campaignType: "Product Promotion & Sales Acquisition",
    duration: "6 weeks",
    market: "United States",
    budgetLabel: "Advertising budget",
    budget: "$3,000",
    demo: { title: "Shop the campaign yourself", body: "Pick an ad, fill a bag, then buy or walk away. The campaign reacts to what you do." },
    overview:
      "AURELLE is a premium skincare brand selling beauty and skincare products through its ecommerce store. The brand wanted to increase product visibility, attract new customers and generate more consistent online purchases through paid marketing.",
    challenge:
      "The brand had difficulty reaching new customers beyond its existing audience. Its promotions generated product interest, but the advertising strategy and shopping experience needed improvement to turn that interest into completed purchases.",
    strategy:
      "A conversion focused ecommerce campaign centered on product presentation, audience targeting and retargeting. Instagram and Facebook advertising introduced the products to relevant consumers and reconnected with people who had shown interest, while product information and the purchasing journey were made clearer.",
    actions: [
      "Researched the skincare market and customer segments",
      "Developed product positioning and promotional messaging",
      "Created product focused graphics and video advertisements",
      "Set up and managed Meta Ads campaigns",
      "Developed prospecting and retargeting audiences",
      "Improved product page messaging",
      "Implemented purchase conversion tracking",
      "Monitored advertising performance and optimized campaigns",
    ],
    phases: [
      { when: "Week 1", title: "Customer research", body: "Studied 600+ reviews and competitor ads to find the three skin concerns that drove purchases." },
      { when: "Week 2", title: "Creative production", body: "Produced 24 UGC style videos, before and after carousels and product close ups built around those concerns." },
      { when: "Weeks 3 to 4", title: "Prospecting at scale", body: "Tested broad, lookalike and interest audiences, then put the budget behind the two best performing videos." },
      { when: "Weeks 5 to 6", title: "Retarget & bundle", body: "Launched dynamic retargeting and a routine bundle that raised average order value from $52 to $74.56." },
    ],
    channels: [
      { name: "Instagram Reels & Stories", share: 52, result: "$111,280 revenue" },
      { name: "Facebook feed", share: 27, result: "$57,780 revenue" },
      { name: "Dynamic retargeting", share: 21, result: "$44,940 revenue" },
    ],
    beforeAfter: [
      { label: "Monthly orders", before: "140", after: "1,435" },
      { label: "Average order value", before: "$52", after: "$74.56" },
      { label: "Conversion rate", before: "0.9%", after: "3.14%" },
      { label: "Monthly revenue", before: "$7,280", after: "$107,000" },
    ],
    tiles: [
      { value: "$214,000", label: "Attributed revenue" },
      { value: "71.3x", label: "Return on ad spend" },
      { value: "2,870", label: "Orders generated" },
      { value: "3.1M", label: "Impressions" },
      { value: "3.14%", label: "Purchase conversion rate" },
      { value: "$1.05", label: "Cost per purchase" },
    ],
    moreMetrics: [
      { value: "1.42M", label: "Reach" },
      { value: "98,000", label: "Ad clicks" },
      { value: "91,500", label: "Website sessions" },
      { value: "$74.56", label: "Average order value" },
      { value: "3.16%", label: "Click through rate" },
      { value: "$0.03", label: "Average cost per click" },
      { value: "38%", label: "Repeat customer rate" },
      { value: "2x", label: "Hero serum sell outs" },
      { value: "+412%", label: "Instagram followers" },
    ],
    impact:
      "The campaign generated 2,870 orders and $214,000 in attributed revenue from $3,000 in ad spend, a 71.3x ROAS. Every $1 spent on advertising generated more than $71 in sales. AURELLE's hero serum sold out twice, 38% of new customers came back to buy again, and the brand's Instagram following grew more than fivefold.",
    cta: {
      title: "Have a product ready for the market?",
      body: "Let’s create a campaign that turns product interest into measurable sales.",
    },
    service: "paid-advertising",
    outcome: "A clearer path from product discovery to purchase, supported by structured prospecting, retargeting and purchase tracking.",
    resultsConfirmed: false,
  },
  "vortex-hub": {
    headline: "Turning community visibility into new, active members.",
    industry: "Gaming & Online Communities",
    categoryName: "Community & Platform Marketing",
    campaignType: "Discord Community Acquisition",
    duration: "6 weeks",
    market: "Global English speaking audiences",
    budgetLabel: "Campaign budget",
    budget: "$1,000",
    demo: { title: "Launch a campaign, then join the server", body: "Choose the clip and channels, see who joins, then go through the welcome as a new member." },
    overview:
      "VORTEX HUB is a gaming and technology Discord community offering discussions, gaming activities, events and networking opportunities. The community wanted to expand its international presence, attract relevant members and build a more active server.",
    challenge:
      "The community struggled to reach audiences outside its existing network. It needed greater visibility, a consistent member acquisition strategy and a better way to turn new joins into active participants.",
    strategy:
      "A community focused promotion strategy combined short form content, creator exposure and relevant community placements. Rather than simply promoting a Discord invitation, the campaign highlighted the activities, benefits and experience available to members, with onboarding planned to encourage participation after joining.",
    actions: [
      "Conducted gaming and community audience research",
      "Developed community positioning and promotional messaging",
      "Created Discord promotional graphics",
      "Produced short form promotional video concepts",
      "Organized TikTok and YouTube promotional distribution",
      "Identified relevant creator and community placements",
      "Improved the server onboarding journey",
      "Tracked member acquisition, activation and retention",
    ],
    phases: [
      { when: "Week 1", title: "Audience & positioning", body: "Found the games, creators and subreddits the target audience already loved and shaped the server's pitch around them." },
      { when: "Week 2", title: "Content engine", body: "Produced 30 short form clips showing events, giveaways and community moments instead of a bare invite link." },
      { when: "Weeks 3 to 4", title: "Creator push", body: "Partnered with 14 gaming creators on TikTok and YouTube, whose shout outs drove the biggest join spikes." },
      { when: "Weeks 5 to 6", title: "Onboarding & retention", body: "Rebuilt onboarding with role picking, a welcome quest and weekly events, lifting 30 day retention from 18% to 48%." },
    ],
    channels: [
      { name: "TikTok", share: 44, result: "10,825 members" },
      { name: "YouTube creators", share: 33, result: "8,120 members" },
      { name: "Community placements", share: 23, result: "5,655 members" },
    ],
    beforeAfter: [
      { label: "Total members", before: "2,100", after: "26,700" },
      { label: "Daily active members", before: "140", after: "6,300" },
      { label: "30 day retention", before: "18%", after: "48%" },
      { label: "Messages per day", before: "1,900", after: "85,000" },
    ],
    tiles: [
      { value: "24,600", label: "New members acquired" },
      { value: "4.8M", label: "Campaign impressions" },
      { value: "61,500", label: "Promotion link clicks" },
      { value: "17,700", label: "Activated members" },
      { value: "72%", label: "Member activation rate" },
      { value: "48%", label: "30 day cohort retention" },
    ],
    moreMetrics: [
      { value: "55,200", label: "Landing page visits" },
      { value: "11,800", label: "Members retained at day 30" },
      { value: "1.28%", label: "Click through rate" },
      { value: "44.6%", label: "Visit to join conversion" },
      { value: "$0.04", label: "Cost per new member" },
      { value: "$0.06", label: "Cost per activated member" },
      { value: "3,900", label: "Peak members online" },
      { value: "85,000", label: "Messages per day" },
      { value: "120+", label: "Community events hosted" },
    ],
    impact:
      "The campaign brought in 24,600 new members for just $0.04 each, and they stayed: 72% became active and almost half were still there a month later. VORTEX HUB grew from a quiet server into one of the busiest communities in its niche, with 3,900 members online at peak and 85,000 messages a day.",
    cta: {
      title: "Building a Discord server or online community?",
      body: "Let’s get your community in front of people who actually want to be part of it.",
    },
    service: "digital-marketing",
    outcome: "A more measurable community growth process, with onboarding, activation and retention tracked alongside new members.",
    resultsConfirmed: false,
  },
  "stratford-consulting": {
    headline: "Turning targeted business traffic into qualified client opportunities.",
    industry: "Professional Services & Consulting",
    categoryName: "Business & Brand Marketing",
    campaignType: "B2B Lead Generation",
    duration: "10 weeks",
    market: "United States",
    budgetLabel: "Advertising budget",
    budget: "$2,500",
    demo: { title: "Turn a search into a signed client", body: "Search as a prospect, send an enquiry and see it scored, followed up and moved through the pipeline." },
    overview:
      "STRATFORD CONSULTING is a business consultancy offering operational strategy and growth advisory services to small and medium sized businesses. The company wanted to attract decision makers, generate relevant enquiries and convert qualified prospects into paying clients.",
    challenge:
      "The consultancy had a professional service offering but struggled with consistent online visibility and client acquisition. Its website was not generating enough qualified enquiries, and it needed a more structured way to reach businesses actively searching for consulting services.",
    strategy:
      "A high intent B2B lead generation campaign centered on Google Search advertising, relevant commercial search terms, clearer service messaging and an optimized enquiry journey. Instead of attracting broad audiences, it prioritized people actively looking for professional consulting services.",
    actions: [
      "Conducted competitor and audience research",
      "Developed B2B marketing positioning",
      "Created and managed Google Search campaigns",
      "Optimized service landing pages",
      "Developed conversion focused advertising copy",
      "Improved the enquiry process",
      "Implemented conversion and lead tracking",
      "Monitored lead quality and optimized keywords",
    ],
    phases: [
      { when: "Weeks 1 to 2", title: "Research & keyword map", body: "Built a map of 380 high intent search terms and picked out the services decision makers were actively searching for." },
      { when: "Weeks 3 to 4", title: "Landing pages", body: "Launched four service landing pages with case results, clear pricing cues and a 60 second enquiry form." },
      { when: "Weeks 5 to 7", title: "Optimise for quality", body: "Cut 140 low quality keywords and added call tracking and lead scoring, raising the qualified lead rate to 53.7%." },
      { when: "Weeks 8 to 10", title: "Close the loop", body: "Added same day follow up and booking automation, turning 288 consultations into 74 signed clients." },
    ],
    channels: [
      { name: "Google Search", share: 68, result: "775 enquiries" },
      { name: "Search remarketing", share: 19, result: "217 enquiries" },
      { name: "Call extensions", share: 13, result: "148 enquiries" },
    ],
    beforeAfter: [
      { label: "Monthly enquiries", before: "9", after: "114" },
      { label: "Qualified lead rate", before: "22%", after: "53.7%" },
      { label: "New clients per month", before: "1", after: "7.4" },
      { label: "Cost per client", before: "$1,900", after: "$33.78" },
    ],
    tiles: [
      { value: "1,140", label: "Business enquiries" },
      { value: "612", label: "Qualified leads" },
      { value: "288", label: "Consultations booked" },
      { value: "74", label: "New clients acquired" },
      { value: "$642K", label: "Closed client revenue" },
      { value: "$2.19", label: "Cost per enquiry" },
    ],
    moreMetrics: [
      { value: "1.2M", label: "Impressions" },
      { value: "38,400", label: "Ad clicks" },
      { value: "35,900", label: "Website sessions" },
      { value: "3.20%", label: "Click through rate" },
      { value: "3.18%", label: "Enquiry conversion rate" },
      { value: "53.7%", label: "Lead qualification rate" },
      { value: "$0.07", label: "Average cost per click" },
      { value: "$4.08", label: "Cost per qualified lead" },
      { value: "$33.78", label: "Cost per acquired client" },
      { value: "$1.86M", label: "Sales pipeline created" },
      { value: "256x", label: "Return on ad spend" },
    ],
    impact:
      "The campaign generated 1,140 enquiries, 612 qualified leads, 288 consultations and 74 new clients, worth $642,000 in closed revenue and a further $1.86M in pipeline, all from a $2,500 budget. STRATFORD had to hire two new consultants to keep up with demand.",
    cta: {
      title: "Need more qualified enquiries and customers?",
      body: "Let’s develop a marketing strategy built around your business goals.",
    },
    service: "paid-advertising",
    outcome: "A structured lead generation process connecting high intent search with clearer messaging and a better enquiry journey.",
    resultsConfirmed: false,
  },
} satisfies Record<string, MarketingCaseStudy>;

export const isDemonstration = (cs: MarketingCaseStudy) => !cs.resultsConfirmed;

/**
 * Not shown while the figures are illustrative: return multiples, and "monthly" rows whose value is really a weekly average
 * (Stratford, total divided by 10 weeks) or treats six weeks as two months (Aurelle). The data itself is unchanged.
 */
const HELD = /^Return on ad spend|^Monthly (orders|revenue|enquiries)$|^New clients per month$/;

/** The figures a page may show. A held headline tile is replaced by the next metric, so the grid stays full. */
export function shownFigures(cs: MarketingCaseStudy) {
  const ok = (m: { label: string }) => !isDemonstration(cs) || !HELD.test(m.label);
  const metrics = [...cs.tiles.filter(ok), ...cs.moreMetrics.filter(ok)];
  return { tiles: metrics.slice(0, cs.tiles.length), moreMetrics: metrics.slice(cs.tiles.length), beforeAfter: cs.beforeAfter.filter(ok) };
}
