"use client";

import type { MouseEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";
import { loadAuditDialog, openAudit } from "@/components/audit/openAudit";
import { HeadsetIcon } from "./Icons";

interface Props {
  className?: string;
  location: string;
  /** Branded gradient button with the headset icon. */
  cta?: boolean;
  /** Runs before the form opens, e.g. to close a menu. */
  onClick?: () => void;
  children: ReactNode;
}

/**
 * Every free audit call to action goes through here. It opens the request form over the current page;
 * new-tab clicks and visitors without JavaScript follow the link to the contact page instead.
 */
export function BookAuditLink({ className, location, cta, onClick, children }: Props) {
  const open = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onClick?.();
    openAudit(location);
  };
  return (
    <a
      href={site.auditHref}
      aria-haspopup="dialog"
      onClick={open}
      onPointerEnter={() => void loadAuditDialog()}
      className={cn(cta && "btn btn-audit", className)}
      data-cta="book-audit"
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
    </a>
  );
}
