import type { Metadata } from "next";
import { articleCover, articlesOf } from "@/data/insights";
import { buildMetadata } from "@/lib/seo";
import { ArticleIndex } from "@/components/insights/ArticleIndex";

export const metadata: Metadata = buildMetadata({
  title: "Guides: How to Build Websites, Stores, Automation & Software",
  description: "Step by step guides for business owners on planning and building a website, online store, automation or custom software.",
  path: "/guides",
  image: articleCover(articlesOf("guides")[0]!),
});

export default function GuidesPage() {
  return <ArticleIndex kind="guides" title="Step by step guides you can put to work." description="How to plan and build websites, online stores, automation and software. One job per guide." />;
}
