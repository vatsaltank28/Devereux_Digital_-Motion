"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { loadAuditDialog, OPEN_AUDIT_EVENT } from "./openAudit";

const AuditDialog = dynamic(() => loadAuditDialog().then((m) => m.AuditDialog), { ssr: false });
const HASH = new URL(site.auditHref, site.url).hash;

/** Mounted once in the root layout. The form's code loads the first time a visitor asks for it. */
export function AuditDialogHost() {
  // `id` changes on every request, so the dialog reopens even when it is triggered from the same button.
  const [request, setRequest] = useState<{ id: number; location: string } | null>(null);

  useEffect(() => {
    const open = (location: string) => setRequest((r) => ({ id: (r?.id ?? 0) + 1, location }));
    const onOpen = (e: Event) => open((e as CustomEvent<string>).detail);
    const onHash = () => {
      if (window.location.hash === HASH) open("link");
    };
    window.addEventListener(OPEN_AUDIT_EVENT, onOpen);
    window.addEventListener("hashchange", onHash);
    onHash();
    return () => {
      window.removeEventListener(OPEN_AUDIT_EVENT, onOpen);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  return request ? <AuditDialog requestId={request.id} location={request.location} /> : null;
}
