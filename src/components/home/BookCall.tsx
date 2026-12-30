import { BookCallLink } from "@/components/ui/BookCallLink";
import { RatingLine } from "@/components/ui/RatingLine";
import { ArrowRight, CheckIcon } from "@/components/ui/Icons";
import { ctaLabels, site } from "@/lib/site";
import "@/styles/call-card.css";

const points = [
  { t: "Completely free", d: "A focused 15 minute call about your business." },
  { t: "Flexible scheduling", d: "Pick a time that suits you, in your own time zone." },
  { t: "No obligation", d: "Honest advice you can act on, whether or not we work together." },
];

/** Homepage free call card: heading, short tick list, one button that opens Calendly, then the email address. */
export function BookCall() {
  return (
    <section id="free-call" aria-labelledby="call-title" className="section-tight scroll-mt-[var(--header-h)] border-t border-line">
      <div className="wrap-wide">
        <div className="call-card">
          <div>
            <h2 id="call-title" className="t-h2 max-w-[20ch]">Not Sure Where to Start? Let’s Find the Right Solution.</h2>
            <p className="call-lead">
              Book a free 15 minute call. We’ll look at where you are now, identify opportunities and help you understand the best next steps.
            </p>
          </div>
          <div>
            <ul className="call-points">
              {points.map((p) => (
                <li key={p.t}>
                  <CheckIcon size={20} strokeWidth={3} className="call-tick" />
                  <span><b>{p.t}.</b> {p.d}</span>
                </li>
              ))}
            </ul>
            <p className="call-next">Next step: pick a time that suits you.</p>
            <BookCallLink className="btn call-btn" location="home-call">{ctaLabels.call} <ArrowRight /></BookCallLink>
            <RatingLine className="mt-4" />
            <p className="call-mail">Or email <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}
