/**
 * Trustpilot configuration. Nothing here is a secret: TrustBox widgets are public embeds.
 *
 * The business unit ID and template IDs must be copied from the Trustpilot Business dashboard
 * (Integrations → Website → TrustBox widgets). Until they are set, every placement renders a
 * plain link to the profile instead of a widget: no score, stars or review text is hardcoded.
 */
const clean = (v: string | undefined) => (v?.trim() ? v.trim() : null);

export const trustpilot = {
  profileUrl: "https://www.trustpilot.com/review/devereuxdigitals.com",
  bootstrapSrc: "https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js",
  businessUnitId: clean(process.env.NEXT_PUBLIC_TRUSTPILOT_BUSINESS_UNIT_ID),
  templates: {
    /** Compact rating, footer. */
    mini: clean(process.env.NEXT_PUBLIC_TRUSTPILOT_TEMPLATE_MINI),
    /** Homepage review carousel/slider. */
    carousel: clean(process.env.NEXT_PUBLIC_TRUSTPILOT_TEMPLATE_CAROUSEL),
    /** Reviews page grid. */
    grid: clean(process.env.NEXT_PUBLIC_TRUSTPILOT_TEMPLATE_GRID),
  },
} as const;

export type TrustBoxKind = keyof typeof trustpilot.templates;

/** True once the business unit ID and at least one template are configured. */
export const trustpilotEnabled = Boolean(trustpilot.businessUnitId && Object.values(trustpilot.templates).some(Boolean));
