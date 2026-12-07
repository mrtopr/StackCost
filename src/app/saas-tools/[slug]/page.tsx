import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ExternalLink, X } from "lucide-react";
import { getSaasToolBySlug } from "@/lib/store";
import { buildAffiliateUrl, SITE_CONFIG } from "@/lib/site-config";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = await getSaasToolBySlug(slug);
  if (!tool) return { title: "SaaS Tool Not Found" };

  return {
    title: `${tool.name} Pricing, Free Tier Limits & Top Alternatives`,
    description: `${tool.name} (${tool.category}): ${tool.freeTier}. Paid plans start at $${tool.startingPriceUsd}${tool.billingUnit}. Top alternatives: ${tool.alternatives.join(", ")}.`,
    alternates: { canonical: `/saas-tools/${tool.slug}` },
  };
}

export default async function SaasToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = await getSaasToolBySlug(slug);
  if (!tool) notFound();

  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: tool.category,
    operatingSystem: "Web",
    url: `${SITE_CONFIG.url}/saas-tools/${tool.slug}`,
    offers: {
      "@type": "Offer",
      price: tool.startingPriceUsd,
      priceCurrency: "USD",
    },
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={schema} />

      <Link
        href="/saas-tools"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5c574d] hover:text-[#14532d]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to SaaS Directory
      </Link>

      <div className="mt-4 rounded-3xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <span className="rounded-md bg-[#e6f2ea] px-2.5 py-0.5 text-xs font-semibold text-[#14532d]">
              {tool.category}
            </span>
            <h1 className="font-editorial mt-2 text-3xl font-bold text-[#181715]">{tool.name}</h1>
            <p className="mt-2 text-sm text-[#4a463f]">{tool.tagline}</p>
          </div>
          <a
            href={buildAffiliateUrl(tool.affiliateUrl, `saas-detail-${tool.slug}`)}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#14532d] px-4 py-2.5 text-xs font-semibold text-[#fffdf8] hover:bg-[#166534]"
          >
            Open {tool.name} Pricing <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <div className="text-xs text-[#6b665c]">Free Tier</div>
            <div className="mt-1 text-sm font-medium text-[#181715]">{tool.freeTier}</div>
          </div>
          <div className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <div className="text-xs text-[#6b665c]">Starting Paid Plan</div>
            <div className="mt-1 font-mono text-xl font-bold text-[#14532d]">
              ${tool.startingPriceUsd}{" "}
              <span className="text-xs font-normal text-[#6b665c]">{tool.billingUnit}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-5">
            <h2 className="text-sm font-bold text-[#14532d]">Strengths</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#37352f]">
              {tool.pros.map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-5">
            <h2 className="text-sm font-bold text-[#b45309]">Trade-offs &amp; Limits</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#4a463f]">
              {tool.cons.map((c) => (
                <li key={c} className="flex items-start gap-2">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309]" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-5">
          <h2 className="text-sm font-bold text-[#181715]">Top {tool.name} Alternatives</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {tool.alternatives.map((alt) => (
              <span
                key={alt}
                className="rounded-lg border border-[#d6ccb9] bg-[#fffdf8] px-3 py-1.5 text-xs font-medium text-[#37352f]"
              >
                {alt}
              </span>
            ))}
          </div>
        </div>
      </div>

      <AdSlot variant="in-content" />
    </div>
  );
}
