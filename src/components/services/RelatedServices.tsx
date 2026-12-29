import Link from "next/link";
import { relatedServices } from "@/data/relatedServices";
import { ArrowRight } from "@/components/ui/Icons";

/** Last thing on a service page: the two services that pair with this one, each with its reason. */
export function RelatedServices({ slug }: { slug: string }) {
  return (
    <nav aria-labelledby="related-services-title" className="border-t border-line">
      <div className="wrap-wide">
        <h2 id="related-services-title" className="t-h4 pt-8 md:pt-10">Works well with</h2>
        <ul className="mt-2 grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {relatedServices(slug).map(({ service, why }) => (
            <li key={service.slug} className="flex sm:first:pr-8 sm:last:pl-8">
              <Link href={`/services/${service.slug}`} className="arrow-host group flex w-full items-center justify-between gap-6 py-6 transition-colors hover:text-accent-bright md:py-8">
                <span>
                  <span className="t-h4 block">{service.title}</span>
                  <span className="mt-1.5 block text-[0.95rem] text-muted">{why}</span>
                </span>
                <ArrowRight className="shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/services" className="link-arrow mb-4 inline-flex min-h-11 items-center text-sm">See all services</Link>
      </div>
    </nav>
  );
}
