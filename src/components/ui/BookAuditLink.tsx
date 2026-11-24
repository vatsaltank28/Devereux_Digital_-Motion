import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/site";

interface Props {
  className?: string;
  location: string;
  children: ReactNode;
}

/**
 * Every "Book a Free Audit" CTA goes through here so the Calendly URL lives in one place (site.bookingUrl).
 * With a URL it sends the visitor straight to the Calendly booking page; without one it falls back to /contact.
 */
export function BookAuditLink({ className, location, children }: Props) {
  const url = site.bookingUrl;
  if (!url) {
    return (
      <Link href="/contact" className={className} data-cta="book-audit" data-location={location}>
        {children}
      </Link>
    );
  }
  return (
    <a href={url} className={className} data-cta="book-audit" data-location={location}>
      {children}
    </a>
  );
}
