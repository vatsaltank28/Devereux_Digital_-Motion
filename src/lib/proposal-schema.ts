import { z } from "zod";
import { serviceOptions } from "./enquiry-schema";

/** Netlify form name. Keep in sync with public/__forms.html. */
export const PROPOSAL_FORM = "proposal";

/** Labels are submitted as they are, so the email reads naturally. */
export const proposalServices: string[] = serviceOptions.map((o) => o.label);

export const proposalBudgets = ["Under $750", "$750 to $1,500", "$1,500 to $5,000", "$5,000 to $10,000", "$10,000 to $25,000", "$25,000 to $50,000", "$50,000 to $100,000", "Above $100,000"];

const digits = (v: string) => v.replace(/\D/g, "").length;

/** Request a proposal. Used by the browser form (instant feedback) and the API route (authoritative check). */
export const proposalSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(100, "Keep your name under 100 characters."),
  email: z.string().trim().max(200).pipe(z.email("Enter a valid email address, like name@company.com.")),
  phone: z
    .string()
    .trim()
    .max(40, "Enter a valid phone number.")
    .refine((v) => v === "" || (/^\+?[\d\s()./-]+$/.test(v) && digits(v) >= 7 && digits(v) <= 17), "Enter a valid phone number."),
  company: z.string().trim().max(200, "Keep this under 200 characters."),
  service: z.string().refine((v) => proposalServices.includes(v), "Select a service."),
  budget: z.string().refine((v) => v === "" || proposalBudgets.includes(v), "Choose a budget from the list."),
  message: z.string().trim().min(10, "Tell us a little about the project.").max(4000, "Keep this under 4,000 characters."),
  /** Honeypot, real users never see or fill this. */
  nickname: z.string().max(200).optional().default(""),
  startedAt: z.number().int().optional(),
});

export type ProposalData = z.output<typeof proposalSchema>;
export const PROPOSAL_FIELDS = ["name", "email", "phone", "company", "service", "budget", "message"] as const;
export type ProposalField = (typeof PROPOSAL_FIELDS)[number];
export type ProposalErrors = Partial<Record<ProposalField, string>>;

export function proposalErrors(values: Record<ProposalField, string>): ProposalErrors {
  const result = proposalSchema.safeParse(values);
  const out: ProposalErrors = {};
  if (!result.success) {
    for (const issue of result.error.issues) out[issue.path[0] as ProposalField] ??= issue.message;
  }
  return out;
}
