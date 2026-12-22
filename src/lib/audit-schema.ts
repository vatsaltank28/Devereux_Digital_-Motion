import { z } from "zod";
import { serviceOptions } from "./enquiry-schema";

/** Netlify form name. Keep in sync with public/__forms.html. */
export const AUDIT_FORM = "audit-call";

/** Labels are submitted as they are, so the email reads naturally. */
export const auditServices: string[] = serviceOptions.map((o) => o.label);

export const auditBudgets = ["Under $750", "$750 to $1,500", "$1,500 to $5,000", "$5,000 to $10,000", "$10,000 to $25,000", "$25,000 to $50,000", "$50,000 to $100,000", "Above $100,000"];

const phoneDigits = (v: string) => v.replace(/\D/g, "").length;

/** Free audit call request. Used by the browser form (instant feedback) and the API route (authoritative check). */
export const auditSchema = z.object({
  service: z.string().refine((v) => auditServices.includes(v), "Select a service."),
  name: z.string().trim().min(2, "Enter your full name.").max(100, "Keep your name under 100 characters."),
  email: z.string().trim().max(200).pipe(z.email("Enter a valid email address, like name@company.com.")),
  website: z.string().trim().max(300, "Keep this under 300 characters.").optional().default(""),
  budget: z.string().refine((v) => v === "" || auditBudgets.includes(v), "Choose a budget from the list.").optional().default(""),
  /** Includes the country code, e.g. "+44 7700 900123". */
  phone: z
    .string()
    .trim()
    .max(40, "Enter a valid phone number.")
    .regex(/^\+[\d\s()./-]+$/, "Enter a valid phone number.")
    .refine((v) => phoneDigits(v) >= 7 && phoneDigits(v) <= 17, "Enter a valid phone number."),
  /** Honeypot, real users never see or fill this. */
  nickname: z.string().max(200).optional().default(""),
  startedAt: z.number().int().optional(),
});

export type AuditData = z.output<typeof auditSchema>;
export type AuditField = "service" | "name" | "email" | "website" | "budget" | "phone";
export type AuditErrors = Partial<Record<AuditField, string>>;

export function auditErrors(values: Record<AuditField, string>): AuditErrors {
  const result = auditSchema.safeParse(values);
  const out: AuditErrors = {};
  if (!result.success) {
    for (const issue of result.error.issues) {
      const key = issue.path[0] as AuditField;
      out[key] ??= issue.message;
    }
  }
  return out;
}
