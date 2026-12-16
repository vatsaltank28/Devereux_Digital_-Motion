import Script from "next/script";
import { trustpilot, trustpilotEnabled } from "@/lib/trustpilot";

/** The single TrustBox bootstrap script for the whole site, rendered only when widgets are configured. */
export function TrustpilotScript() {
  if (!trustpilotEnabled) return null;
  return <Script id="trustpilot-bootstrap" src={trustpilot.bootstrapSrc} strategy="lazyOnload" />;
}
