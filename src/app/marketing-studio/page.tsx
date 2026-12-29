import type { Metadata } from "next";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Studio } from "@/components/studio/Studio";
import "@/styles/studio.css";

export const metadata: Metadata = buildMetadata({
  title: "Interactive Marketing Studio",
  description: "Answer a few questions about your business and see which marketing channels fit, why they fit and how a campaign could work. Free, with no account needed.",
  path: "/marketing-studio",
});

export default function MarketingStudioPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Marketing Studio", path: "/marketing-studio" }])} />
      <Studio />
    </>
  );
}
