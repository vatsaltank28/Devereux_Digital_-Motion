"use client";

import Link from "next/link";
import { budgetLabel, type Business } from "@/data/studio/businesses";
import { approach, channels, chosenChannels, closestDemo, nameOf, servicesFor, summary, websiteOf, type Profile, type StepId } from "@/data/studio/strategy";
import { getService } from "@/data/services";
import { LinkButton } from "@/components/ui/Button";
import { MarketingDemo } from "@/components/work/demos/MarketingDemo";
import { AdPreview, Journey } from "./Campaign";

/** Everything the visitor said, as one page they can check and correct. */
export function PlanView({ p, biz, edit }: { p: Profile; biz: Business; edit: (s: StepId) => void }) {
  const { goal, others } = summary(p);
  const place = p.places.trim();
  const site = websiteOf(p);
  const facts: { step: StepId; label: string; value: string }[] = [
    { step: "business", label: "Business", value: biz.label },
    { step: "goals", label: "Also aiming for", value: others.map((o) => o.label).join(", ") || "One clear goal" },
    { step: "offer", label: "Offer", value: p.offer.trim() },
    { step: "audience", label: "Audience", value: [p.audience.trim(), p.reach, place].filter(Boolean).join(", ") || "Not set" },
    { step: "presence", label: "Online today", value: [site && `Website: ${site.toLowerCase()}`, p.platforms.join(", ")].filter(Boolean).join(". ") || "Not set" },
    { step: "budget", label: "Monthly ad spend", value: p.budget === null ? "Not set" : budgetLabel(p.budget, p.currency) },
  ];
  return (
    <div className="stu-plan">
      <p className="stu-statement">
        <b>{nameOf(p)}</b> wants to <b>{goal}</b>{p.audience.trim() && <> by reaching <b>{p.audience.trim()}</b></>}{place && <> in <b>{place}</b></>}.
      </p>
      <div className="stu-plan-grid">
        <div className="stu-plan-main">
          <section aria-labelledby="plan-approach">
            <h3 id="plan-approach" className="stu-sub">The approach</h3>
            <p className="stu-approach">{approach(p, biz)}</p>
          </section>
          <section aria-labelledby="plan-journey">
            <h3 id="plan-journey" className="stu-sub">The customer journey</h3>
            <Journey p={p} biz={biz} wide />
          </section>
          <section aria-labelledby="plan-channels">
            <div className="stu-sub-row">
              <h3 id="plan-channels" className="stu-sub">Channels, and the first move on each</h3>
              <button type="button" className="stu-text" onClick={() => edit("channels")}>Edit<span className="sr-only"> channels</span></button>
            </div>
            <dl className="stu-moves">
              {chosenChannels(p).map((id) => <div key={id}><dt>{channels[id].name}</dt><dd>{channels[id].first}</dd></div>)}
            </dl>
          </section>
          <section aria-labelledby="plan-facts">
            <h3 id="plan-facts" className="stu-sub">Your answers</h3>
            <dl className="stu-facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                  <dd className="stu-fact-edit"><button type="button" className="stu-text" onClick={() => edit(f.step)}>Edit<span className="sr-only"> {f.label.toLowerCase()}</span></button></dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
        <aside aria-label="Your sample ad"><AdPreview p={p} biz={biz} /></aside>
      </div>
    </div>
  );
}

/** The closest playable campaign, then the services that would build the visitor's own. */
export function CampaignView({ p, biz }: { p: Profile; biz: Business }) {
  const demo = closestDemo(biz.model);
  const services = servicesFor(p).flatMap((s) => { const sv = getService(s.slug); return sv ? [{ ...s, title: sv.title }] : []; });
  const [first] = services;
  return (
    <div className="stu-campaign">
      <MarketingDemo slug={demo.slug} />
      <section aria-labelledby="stu-services" className="stu-next">
        <div>
          <h3 id="stu-services" className="t-h3">Build this for {nameOf(p) === "Your business" ? "your business" : nameOf(p)}</h3>
          <p className="t-body mt-3">Send your plan with an enquiry and we will reply with what we would do first. You can read and edit everything before it is sent.</p>
          <LinkButton href={`/contact?from=studio${first ? `&service=${first.slug}` : ""}#enquiry-form`} arrow location="studio-campaign" className="mt-6 max-sm:w-full">Start a Project</LinkButton>
        </div>
        <ul>
          {services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}><b>{s.title}</b><span>{s.why}</span></Link></li>)}
        </ul>
      </section>
    </div>
  );
}
