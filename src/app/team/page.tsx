import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = buildMetadata({
  title: "Meet the Team",
  description: "The people behind Devereux Digitals.",
  path: "/team",
  noindex: true,
});

/** Left blank on purpose until the client supplies team profiles. Then remove `noindex` and add /team to sitemap.ts. */
export default function TeamPage() {
  return (
    <div className="min-h-[70svh]">
      <PageHero title="Meet the Team" trail={[{ name: "Home", href: "/" }, { name: "Meet the Team" }]} />
    </div>
  );
}
