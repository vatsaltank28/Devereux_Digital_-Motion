"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";
import { HeadsetIcon } from "./Icons";

interface Props {
  className?: string;
  location: string;
  /** Branded gradient button with the headset icon. */
  cta?: boolean;
  /** Runs alongside the link, e.g. to close a menu. */
  onClick?: () => void;
  children: ReactNode;
}

/** Every "Book a Free 15 Minute Call" action goes through here and opens the Calendly page (site.bookingUrl) in a new tab. */
export function BookCallLink({ className, location, cta, onClick, children }: Props) {
  return (
    <a
      href={site.bookingUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={cn(cta && "btn btn-call", className)}
      data-cta="book-call"
      data-location={location}
    >
      {cta ? (
        <>
          <HeadsetIcon size={22} className="shrink-0" />
          <span>{children}</span>
        </>
      ) : (
        children
      )}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
