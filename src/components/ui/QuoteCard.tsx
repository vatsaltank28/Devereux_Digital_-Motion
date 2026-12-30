import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import "@/styles/quote-card.css";

const TONES = ["is-blue", "is-violet", "is-pink"] as const;

const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

/**
 * The site's one review format, from the client's reference: the quote, then photo, name, role and location.
 * Without a photo the person's initials are shown. Details that are not known are left out, never filled in.
 */
export function QuoteCard({ quote, title, name, photo, role, location, tone = 0, large, action, note }: {
  quote: string;
  title?: string;
  name: string;
  photo?: string;
  role?: string;
  location?: string;
  /** Position in the list: colours rotate through the brand's blue, violet and pink. */
  tone?: number;
  large?: boolean;
  /** Link to the proof: the original chat or public review. */
  action?: ReactNode;
  note?: string;
}) {
  return (
    <figure className={cn("qc", TONES[tone % TONES.length], large && "is-large")}>
      {title && <p className="qc-title">{title}</p>}
      <blockquote>“{quote}”</blockquote>
      <figcaption>
        <span aria-hidden="true" className={cn("qc-photo", photo?.startsWith("/clients/") && "is-logo")}>
          {photo ? <Image src={photo} alt="" width={128} height={128} /> : name === "Verified client" ? (
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
          ) : initials(name)}
        </span>
        <span className="qc-who"><b>{name}</b>{role && <span>{role}</span>}{location && <span>{location}</span>}</span>
        {action}
      </figcaption>
      {note && <p className="qc-note">{note}</p>}
    </figure>
  );
}
