import type { Metadata } from "next";
import { articleCover, articlesOf } from "@/data/insights";
import { buildMetadata } from "@/lib/seo";
import { ArticleIndex } from "@/components/insights/ArticleIndex";

export const metadata: Metadata = buildMetadata({
  title: "Insights: Websites, Ecommerce, AI Automation & Software",
  description: "Practical ideas on AI, digital experiences and online growth, to help business owners understand a problem and decide what to do next.",
  path: "/insights",
  image: articleCover(articlesOf("insights")[0]!),
});

export default function InsightsPage() {
  return <ArticleIndex kind="insights" title="Insights for building and growing smarter." description="Practical ideas on AI, digital experiences and online growth." />;
}
