import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { getPricing } from "@/data/pricing";
import { AI_HUB, aiSolutions, getSolution, solutionEnquiry, solutionHref } from "@/data/aiSolutions";
import type { Faq } from "@/data/types";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { FinalCTA } from "@/components/home/FinalCTA";
import { FAQAccordion } from "@/components/services/FAQAccordion";
import { PlanCard, usd } from "@/components/services/PlanCard";
import { ServicePlans } from "@/components/services/ServicePlans";
import { PricingTabs, type PricingTab } from "@/components/pricing/PricingTabs";
import "@/styles/plans.css";

const start = (slug: string) => getPricing(slug)!.starting.price;
const voice = getSolution("ai-voice-agents")!.pricing;

export const metadata: Metadata = buildMetadata({
  title: "Pricing: AI, Websites, Marketing & Design",
  description: `Starting prices for every service: websites from ${usd(start("web-design-development"))}, online stores from ${usd(start("ecommerce-solutions"))}, workflow automation from ${usd(start("ai-business-solutions"))} and logo design from ${usd(start("branding-creative-design"))}.`,
  path: "/pricing",
});

/** Service tabs after the two AI ones. Prices come from data/pricing.ts. */
const services: { slug: string; label: string; intro: string }[] = [
  { slug: "web-design-development", label: "Websites", intro: "Start with a landing page, then add a monthly package to keep your website maintained and improving." },
  { slug: "ecommerce-solutions", label: "Ecommerce", intro: "Start with a basic online store, then add a monthly package for products, updates and support." },
  { slug: "digital-marketing", label: "Digital marketing", intro: "Start with a strategy, or choose a monthly package for content and channel management." },
  { slug: "paid-advertising", label: "Paid advertising", intro: "Campaign setup for one platform, or monthly management across several." },
  { slug: "branding-creative-design", label: "Logo & branding", intro: "Start with a logo, or choose a monthly package for ongoing design work." },
  { slug: "video-content", label: "Video & content", intro: "Edit a single short form video, or choose a monthly package." },
  { slug: "ai-business-solutions", label: "AI support", intro: "Start with one simple workflow automation, then add monthly support to keep it monitored and up to date." },
];

function Intro({ text, href }: { text: string; href: string }) {
  return (
    <div className="pc-intro">
      <p>{text}</p>
      <Link href={href} className="link-arrow inline-flex min-h-11 items-center">What is included</Link>
    </div>
  );
}

function agentPanel(): ReactNode {
  if (voice.kind !== "monthly") return null;
  return (
    <>
      <Intro text={`Monthly plans for an AI voice or chat agent, plus a one time ${usd(voice.setup)} setup fee.`} href={solutionHref("ai-voice-agents")} />
      <ul className="pc-grid">
        {voice.plans.map((p) => (
          <PlanCard key={p.name} name={p.name} price={p.price} per="/month" text={p.bestFor} features={[...p.features, `One time setup fee of ${usd(voice.setup)}`]} recommended={p.popular} href={solutionEnquiry(`AI agent: ${p.name} (${usd(p.price)}/month + ${usd(voice.setup)} setup)`)} />
        ))}
      </ul>
      <p className="price-note mt-5">Third party subscriptions, phone and messaging charges, API usage and hosting are billed separately where they apply.</p>
    </>
  );
}

function buildsPanel(): ReactNode {
  return (
    <>
      <Intro text="One off builds with a fixed quote before work begins." href={AI_HUB} />
      <ul className="pc-grid pc-grid--four">
        {aiSolutions.map((s) => s.pricing.kind === "build" && (
          <PlanCard key={s.slug} name={s.title} pre="One off build, starting at" price={s.pricing.from} features={[...s.pricing.includes, `Typical timeline: ${s.timeline}`]} href={solutionEnquiry(`${s.title} (from ${usd(s.pricing.from)})`)} cta="Get a fixed quote" />
        ))}
      </ul>
      <p className="price-note mt-5">Third party subscriptions, API usage and hosting are billed separately where they apply.</p>
    </>
  );
}

const tabs: PricingTab[] = [
  { id: "ai-agents", label: "AI agents", panel: agentPanel() },
  { id: "ai-builds", label: "AI automation builds", panel: buildsPanel() },
  ...services.map((s) => ({
    id: s.slug,
    label: s.label,
    panel: (
      <>
        <Intro text={s.intro} href={`/services/${s.slug}`} />
        <ServicePlans pricing={getPricing(s.slug)!} slug={s.slug} />
      </>
    ),
  })),
];

const stats = [
  { value: usd(start("web-design-development")), label: "landing pages from" },
  { value: usd(start("ecommerce-solutions")), label: "online stores from" },
  { value: usd(start("branding-creative-design")), label: "logo design from" },
];

/* Notes and answers restate the Terms page. Change them together. */
const notes = [
  { title: "Agreed in writing first", text: "Your final price depends on scope and is confirmed in your quote or proposal before work begins." },
  { title: "Custom quotes", text: "Need something between packages? Tell us what you’re building and we’ll prepare a solution around it." },
  { title: "Other costs kept separate", text: "Advertising spend, third party subscriptions, API usage, hosting and domains are not part of our fees." },
];

const faqs: Faq[] = [
  ["Are these the final prices?", "They are starting estimates in US dollars. The final price depends on your project scope and is confirmed in your quote or proposal."],
  ["Do I pay upfront for a one off project?", "One off projects begin with a deposit, stated in your proposal. The remaining balance is due on completion."],
  ["How are monthly packages billed?", "They are billed in advance at the start of each billing cycle, using the methods listed on your invoice."],
  ["Can I cancel a monthly package?", "Yes. Packages continue month to month. Please give at least 30 days’ written notice by email, unless your proposal states a different notice period or minimum term."],
  ["What if I need something that is not in a package?", "Send us a message or book a free call. We will scope it with you and prepare a custom quote."],
].map(([question, answer], i) => ({ id: `pricing-${i + 1}`, sortOrder: i + 1, question: question!, answer: answer! }));

export default function PricingPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }])} />
      <PageHero
        label="Pricing"
        title="Clear prices for every service."
        description="Pick a package, or tell us what you need and we’ll prepare a quote around it. All prices in USD."
        trail={[{ name: "Home", href: "/" }, { name: "Pricing" }]}
      >
        <dl className="pc-stats">
          {stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
        </dl>
      </PageHero>

      <section aria-labelledby="packages-title" className="section-tight border-t border-line">
        <div className="wrap-wide">
          <h2 id="packages-title" className="sr-only">Packages and prices by service</h2>
          <PricingTabs tabs={tabs} />
          <dl className="pc-notes">
            {notes.map((n) => <div key={n.title}><dt>{n.title}</dt><dd>{n.text}</dd></div>)}
          </dl>
        </div>
      </section>

      <section aria-labelledby="pricing-faq-title" className="section-tight border-t border-line">
        <div className="wrap-wide grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionLabel>Pricing questions</SectionLabel>
            <h2 id="pricing-faq-title" className="t-h2 mt-4">Before you choose a package.</h2>
          </div>
          <div className="lg:col-span-8"><FAQAccordion faqs={faqs} /></div>
        </div>
      </section>

      <FinalCTA heading="Not sure which package fits?" description="Tell us what you’re working on and we’ll suggest where to start." location="pricing-final-cta" />
    </>
  );
}
