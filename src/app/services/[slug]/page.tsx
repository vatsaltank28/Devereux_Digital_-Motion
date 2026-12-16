import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishedServices, getService } from "@/data/services";
import { buildMetadata } from "@/lib/seo";
import { ServicePageTemplate } from "@/components/services/ServicePageTemplate";
import { AiAutomationPage } from "@/components/services/ai/AiAutomationPage";

const AI_SLUG = "ai-business-solutions";

type Params = { slug: string };

// Only published services are generated; "coming-soon" (and any unknown slug) returns the 404 page.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return publishedServices.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  if (service.slug === AI_SLUG) {
    return buildMetadata({
      title: "AI Automation Services",
      description:
        "Explore AI automation services from Devereux Digitals. Custom AI agents, business workflow automation and intelligent marketing systems designed to streamline operations.",
      path: `/services/${AI_SLUG}`,
    });
  }
  return buildMetadata({
    title: service.seoTitle,
    description: service.seoDescription,
    path: `/services/${service.slug}`,
  });
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  // The AI service has its own page; every other service uses the shared template.
  if (service.slug === AI_SLUG) return <AiAutomationPage service={service} />;
  return <ServicePageTemplate service={service} />;
}
