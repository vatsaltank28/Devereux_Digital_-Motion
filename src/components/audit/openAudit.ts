/** Opens the free audit request form from anywhere on the site. AuditDialogHost listens for this event. */
export const OPEN_AUDIT_EVENT = "devereux:open-audit";

export function openAudit(location: string) {
  window.dispatchEvent(new CustomEvent<string>(OPEN_AUDIT_EVENT, { detail: location }));
}

export const loadAuditDialog = () => import("./AuditDialog");
