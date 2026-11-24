import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = buildMetadata({
  title: "Careers",
  description: "We are building something great and will soon share open roles. Want to be first to hear? Drop us a line.",
  path: "/careers",
  noindex: true,
});

export default function Page() {
  return <ComingSoon label="Careers" title="Join the Devereux team." description="We are building something great and will soon share open roles. Want to be first to hear? Drop us a line." />;
}
