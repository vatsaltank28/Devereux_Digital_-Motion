import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { WaitlistForm } from "@/components/ui/WaitlistForm";

export const metadata: Metadata = buildMetadata({
  title: "Careers & Partners",
  description: "Open roles and our partner programme for agencies, freelancers and platforms are on their way. Join the waitlist to hear first.",
  path: "/careers",
  noindex: true,
});

const tracks = [
  {
    list: "Careers" as const,
    title: "Join the team",
    description: "We are building something great and will soon share open roles. Want to be first to hear?",
  },
  {
    list: "Partners" as const,
    title: "Become a partner",
    description: "Our partner programme for agencies, freelancers and platforms is on its way. Register early interest.",
  },
];

export default function Page() {
  return (
    <section className="relative isolate flex min-h-[80svh] items-center overflow-hidden pb-20 pt-[calc(var(--header-h)+3rem)]">
      <div className="hero-atmosphere absolute inset-0 -z-10 opacity-70" aria-hidden="true" />
      <div className="wrap-wide w-full text-center">
        <div className="flex justify-center">
          <SectionLabel>Careers &amp; Partners</SectionLabel>
        </div>
        <h1 className="t-h1 mx-auto mt-6 max-w-[16ch]">Grow with Devereux.</h1>
        <p className="t-lead mx-auto mt-6 max-w-[36rem]">Whether you want to work with us or alongside us, both are on their way. Join a waitlist and you will hear first.</p>
        <div className="soon-bar mx-auto mt-10" role="progressbar" aria-label="Coming soon" aria-valuetext="In progress">
          <span />
        </div>
        <p className="mt-4 text-sm uppercase tracking-[0.2em] text-subtle">Coming soon</p>
        <div className="mx-auto mt-12 grid max-w-4xl gap-5 text-left md:grid-cols-2">
          {tracks.map((t) => (
            <div key={t.list} className="flex flex-col items-start rounded-2xl border border-[var(--color-border,rgb(127_127_127/0.2))] p-7">
              <h2 className="font-display text-2xl font-semibold tracking-tight">{t.title}</h2>
              <p className="mt-3 flex-1 text-muted">{t.description}</p>
              <div className="mt-6">
                <WaitlistForm list={t.list} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Link href="/" className="btn btn-secondary">Back to home</Link>
        </div>
      </div>
    </section>
  );
}
