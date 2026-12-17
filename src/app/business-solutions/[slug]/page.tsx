import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { aiSolutions, getSolution, solutionHref } from "@/data/aiSolutions";
import { buildMetadata } from "@/lib/seo";
import { SolutionPage } from "@/components/solutions/SolutionPage";

type Params = { slug: string };

// Only the six listed solutions exist; any other slug returns the 404 page.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return aiSolutions.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const s = getSolution((await params).slug);
  if (!s) return {};
  return buildMetadata({ title: s.title, description: s.description, path: solutionHref(s.slug) });
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const s = getSolution((await params).slug);
  if (!s) notFound();
  return <SolutionPage solution={s} />;
}
