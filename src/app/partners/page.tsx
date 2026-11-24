import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = buildMetadata({
  title: "Partners",
  description: "Our partner programme for agencies, freelancers and platforms is on its way. Get in touch to register early interest.",
  path: "/partners",
  noindex: true,
});

export default function Page() {
  return <ComingSoon label="Partners" title="Grow with Devereux." description="Our partner programme for agencies, freelancers and platforms is on its way. Get in touch to register early interest." />;
}
