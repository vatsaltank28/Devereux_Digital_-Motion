import Link from "next/link";
import { ArrowRight } from "@/components/ui/Icons";

const DEMOS = [
  { href: "/work/aurelle#demo", name: "Aurelle", part: "Play the shopper", text: "Tap an ad, fill a bag, then buy or walk away and see what the campaign does next." },
  { href: "/work/nexora#demo", name: "Nexora", part: "Play the new user", text: "Go from a search ad to a free trial, use the product and decide whether to upgrade." },
  { href: "/work/vortex-hub#demo", name: "Vortex Hub", part: "Play the community manager", text: "Choose the clip and channels, launch, then join the server as a new member." },
  { href: "/work/stratford-consulting#demo", name: "Stratford Consulting", part: "Play the prospect", text: "Search, send an enquiry and watch it get scored, followed up and signed." },
  { href: "/services/paid-advertising#demo", name: "A week of ads", part: "Play the advertiser", text: "Pick the better ad, watch the campaign run and move the budget to the winner." },
];

/** Every interactive campaign demo in one place. */
export function DemoIndex() {
  return (
    <section aria-labelledby="demos-title" className="section-tight border-t border-line">
      <div className="wrap-wide">
        <h2 id="demos-title" className="t-h2 max-w-[16ch]">Try a campaign from the inside.</h2>
        <p className="t-body mt-4 max-w-[56ch]">Five short demos you can play through. The brands are fictional, the data is a sample, and nothing you do is sent or saved.</p>
        <ul className="di mt-8 md:mt-12">
          {DEMOS.map((d) => (
            <li key={d.href}>
              <Link href={d.href} className="di-row arrow-host">
                <span className="t-h3">{d.name}</span>
                <span><span className="block font-semibold">{d.part}</span><span className="mt-1 block text-muted">{d.text}</span></span>
                <ArrowRight className="di-arrow" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
