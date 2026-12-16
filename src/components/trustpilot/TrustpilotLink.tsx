import { trustpilot } from "@/lib/trustpilot";
import { cn } from "@/lib/cn";

/** Trustpilot's star mark (a single plain star, used as a small icon, not as a rating). */
export function TrustpilotStar({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="tp-star">
      <path fill="currentColor" d="M12 2l2.9 7.1H22l-5.8 4.3 2.2 7.1L12 16.1l-6.4 4.4 2.2-7.1L2 9.1h7.1z" />
    </svg>
  );
}

/** External link to the Trustpilot profile, identified as opening in a new tab. */
export function TrustpilotLink({ children, href = trustpilot.profileUrl, className }: { children: React.ReactNode; href?: string; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(className)}>
      {children}
      <span className="sr-only"> (opens Trustpilot in a new tab)</span>
    </a>
  );
}
