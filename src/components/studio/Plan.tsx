"use client";

import Link from "next/link";
import type { Business } from "@/data/studio/businesses";
import { approach, channels, chosenChannels, creativeOf, formatOf, goalOf, nameOf, organicOnly, servicesFor, type Profile } from "@/data/studio/strategy";
import { searchIdea } from "@/data/studio/creative";
import { Logo } from "@/components/solutions/usePlayer";
import { BookCallLink } from "@/components/ui/BookCallLink";
import { Button } from "@/components/ui/Button";
import { ctaLabels } from "@/lib/site";
import { AdPreview, Journey } from "./Campaign";

interface Props { p: Profile; biz: Business }

/** Direction for free: the approach, the journey and the channels. Only the first channel opens fully; the rest is for the call. */
export function PreviewView({ p, biz, onExample }: Props & { onExample: () => void }) {
  const [lead, ...rest] = chosenChannels(p).map((id) => channels[id]);
  const unpaid = organicOnly(p);
  return (
    <div className="stu-plan">
      <p className="stu-statement">
        <b>{nameOf(p)}</b> wants to <b>{goalOf(p)}</b>{p.audience.trim() && <> by reaching <b>{p.audience.trim()}</b></>}{p.places.trim() && <> in <b>{p.places.trim()}</b></>}.
      </p>
      <div className="stu-plan-grid">
        <div className="stu-plan-main">
          <section aria-labelledby="plan-approach">
            <h2 id="plan-approach" className="stu-sub">The approach</h2>
            <p className="stu-approach">{approach(p, biz)}</p>
          </section>
          <section aria-labelledby="plan-journey">
            <h2 id="plan-journey" className="stu-sub">How a customer gets to you</h2>
            <Journey biz={biz} wide />
          </section>
          <section aria-labelledby="plan-channels">
            <h2 id="plan-channels" className="stu-sub">Recommended channels</h2>
            <div className="stu-lead-ch">
              <small>Start here</small>
              <h3>{lead!.logo && <Logo name={lead!.logo} size={22} />}{lead!.name}</h3>
              <p>{lead!.first}</p>
              <Button arrow className="mt-5 max-sm:w-full" onClick={onExample}>See how we would do it</Button>
            </div>
            <ul className="stu-held">
              {rest.map((c) => <li key={c.id}><b>{c.logo && <Logo name={c.logo} size={18} />}{c.name}</b><span>We’ll map this out on your free call</span></li>)}
            </ul>
          </section>
          <section aria-labelledby="plan-full">
            <h2 id="plan-full" className="stu-sub">Part of your full strategy</h2>
            <p className="mt-2 text-muted">{unpaid ? "Schedule, targeting and timeline" : "Budget split, targeting and timeline"}. We work these out with you, using your real numbers.</p>
          </section>
        </div>
        <aside aria-labelledby="plan-ad">
          <h2 id="plan-ad" className="stu-sub mb-3">Your sample {unpaid ? "post" : "ad"}</h2>
          <AdPreview p={p} biz={biz} />
        </aside>
      </div>
    </div>
  );
}

/** What the visitor has, what we take on, and one main action. */
export function NextView({ p, biz }: Props) {
  const [lead, ...rest] = chosenChannels(p).map((id) => channels[id]);
  const names = new Intl.ListFormat("en", { type: "conjunction" }).format(rest.map((c) => (/^(SEO|Meta|Google|TikTok)/.test(c.name) ? c.name : c.name.toLowerCase())));
  const [service] = servicesFor(p);
  const { idea } = formatOf(lead!.id, biz.model) === "search" ? searchIdea : creativeOf(p);
  return (
    <div className="stu-end">
      <div className="stu-end-grid">
        <section aria-labelledby="end-have">
          <h2 id="end-have" className="stu-sub">What you have now</h2>
          <ul><li>Where to start: {lead!.name}</li><li>One creative idea: {idea}</li><li>The path your customers take</li><li>The channels to add next</li></ul>
        </section>
        <section aria-labelledby="end-we" className="stu-end-we">
          <h2 id="end-we" className="stu-sub">What we do for you</h2>
          <ul><li>A full plan for {names}</li><li>Targeting, {organicOnly(p) ? "schedule" : "budget split"} and timeline</li><li>The creative, pages and tracking, built</li><li>Running it, checking it and improving it</li></ul>
        </section>
      </div>
      <div className="stu-book">
        <BookCallLink cta className="btn-call-lg max-sm:w-full" location="studio-next">{ctaLabels.call}</BookCallLink>
        <p>Free, 15 minutes, no obligation.</p>
        <Link href={`/contact?from=studio&service=${service}#enquiry-form`} className="stu-text inline-flex items-center">Prefer to write? Send us your answers</Link>
      </div>
    </div>
  );
}
