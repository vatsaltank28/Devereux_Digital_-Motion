import Link from "next/link";
import { SectionLabel } from "./SectionLabel";
import { WaitlistForm } from "./WaitlistForm";

/** Placeholder page with an animated loading bar for sections still being prepared. */
export function ComingSoon({ label, title, description }: { label: string; title: string; description: string }) {
  return (
    <section className="relative isolate flex min-h-[80svh] items-center overflow-hidden pb-20 pt-[calc(var(--header-h)+3rem)]">
      <div className="hero-atmosphere absolute inset-0 -z-10 opacity-70" aria-hidden="true" />
      <div className="wrap-wide w-full text-center">
        <div className="flex justify-center">
          <SectionLabel>{label}</SectionLabel>
        </div>
        <h1 className="t-h1 mx-auto mt-6 max-w-[16ch]">{title}</h1>
        <p className="t-lead mx-auto mt-6 max-w-[34rem]">{description}</p>
        <div className="soon-bar mx-auto mt-10" role="progressbar" aria-label="Coming soon" aria-valuetext="In progress">
          <span />
        </div>
        <p className="mt-4 text-sm uppercase tracking-[0.2em] text-subtle">Coming soon</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3">
          <WaitlistForm list={label === "Partners" ? "Partners" : "Careers"} />
          <Link href="/" className="btn btn-secondary">Back to home</Link>
        </div>
      </div>
    </section>
  );
}
