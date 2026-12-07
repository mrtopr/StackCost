import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, ArrowLeft } from "lucide-react";
import {
  formatContextWindow,
  formatTokenPrice,
  getAiModelBySlug,
  getCatalog,
} from "@/lib/store";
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
  const model = await getAiModelBySlug(slug);
  if (!model) return { title: "Model Not Found" };

  return {
    title: `${model.name} API Pricing, Context Window & Cost Analysis`,
    description: `${model.name} by ${model.provider} costs ${formatTokenPrice(
      model.inputPer1M
    )}/1M input tokens and ${formatTokenPrice(
      model.outputPer1M
    )}/1M output tokens with a ${formatContextWindow(model.contextWindow)} context window.`,
    alternates: { canonical: `/ai-models/${model.slug}` },
  };
}

export default async function AiModelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [model, catalog] = await Promise.all([
    getAiModelBySlug(slug),
    getCatalog(),
  ]);

  if (!model) notFound();

  const peers = catalog.aiModels
    .filter((m) => m.slug !== model.slug)
    .sort((a, b) => b.qualityScore - a.qualityScore)
    .slice(0, 4);

  const cost10MIn2MOut = 10 * model.inputPer1M + 2 * model.outputPer1M;

  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${model.name} API`,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Cloud API",
    description: model.summary,
    url: `${SITE_CONFIG.url}/ai-models/${model.slug}`,
    offers: {
      "@type": "Offer",
      price: model.inputPer1M,
      priceCurrency: "USD",
      description: `$${model.inputPer1M}/1M input tokens, $${model.outputPer1M}/1M output tokens`,
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `How much does ${model.name} API cost per 1M tokens?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${model.name} costs ${formatTokenPrice(
            model.inputPer1M
          )} per 1M input tokens and ${formatTokenPrice(
            model.outputPer1M
          )} per 1M output tokens, with a ${formatContextWindow(
            model.contextWindow
          )} token context window.`,
        },
      },
      {
        "@type": "Question",
        name: `How much is a typical monthly SaaS workload on ${model.name}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Processing 10M input tokens and generating 2M output tokens per month on ${model.name} costs $${cost10MIn2MOut.toFixed(
            2
          )}/month.`,
        },
      },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={[schema, faqSchema]} />

      <Link
        href="/ai-models"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5c574d] hover:text-[#14532d]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to all AI models
      </Link>

      <div className="mt-4 rounded-3xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#14532d]">
              {model.provider} · Updated {model.lastUpdated}
            </span>
            <h1 className="font-editorial mt-1 text-3xl font-bold text-[#181715]">{model.name}</h1>
            <p className="mt-2 max-w-2xl text-sm text-[#4a463f]">{model.summary}</p>
          </div>
          <a
            href={buildAffiliateUrl(model.officialUrl, `model-${model.slug}`)}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#14532d] px-4 py-2.5 text-xs font-semibold text-[#fffdf8] hover:bg-[#166534]"
          >
            Official API Pricing <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <div className="text-xs text-[#6b665c]">Input / 1M tokens</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#14532d]">
              {formatTokenPrice(model.inputPer1M)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <div className="text-xs text-[#6b665c]">Output / 1M tokens</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#92400e]">
              {formatTokenPrice(model.outputPer1M)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <div className="text-xs text-[#6b665c]">Context Window</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#181715]">
              {formatContextWindow(model.contextWindow)}
            </div>
          </div>
          <div className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <div className="text-xs text-[#6b665c]">Throughput</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#181715]">
              {model.speedTokensPerSec} tok/s
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <h2 className="text-sm font-bold text-[#181715]">Real-World Workload Estimate</h2>
            <p className="mt-1 text-sm text-[#37352f]">
              Processing <strong>10M input tokens</strong> and generating{" "}
              <strong>2M output tokens</strong> per month on {model.name} costs{" "}
              <span className="font-mono font-bold text-[#14532d]">
                ${cost10MIn2MOut.toFixed(2)}/month
              </span>
              .
            </p>
            <Link
              href={`/calculators?model=${encodeURIComponent(model.slug)}`}
              className="mt-2 inline-block text-xs font-semibold text-[#14532d] hover:underline"
            >
              Test your exact token volume in ROI Calculator →
            </Link>
          </div>

          <div className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <h2 className="text-sm font-bold text-[#181715]">Best Use Cases</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {model.bestFor.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-[#d6ccb9] bg-[#fffdf8] px-2.5 py-1 text-xs font-medium text-[#37352f]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AdSlot variant="in-content" />

      <section className="mt-8 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
        <h2 className="font-editorial text-lg font-bold text-[#181715]">
          Compare {model.name} Against Alternatives
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {peers.map((peer) => (
            <Link
              key={peer.slug}
              href={`/compare/${model.slug}-vs-${peer.slug}`}
              className="flex items-center justify-between rounded-xl border border-[#e2d9c8] bg-[#faf6ee] px-4 py-3 text-sm font-medium text-[#181715] hover:border-[#14532d]"
            >
              <span>
                {model.name} vs. {peer.name}
              </span>
              <span className="font-mono text-xs text-[#6b665c]">
                {formatTokenPrice(peer.inputPer1M)} / {formatTokenPrice(peer.outputPer1M)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
        <h2 className="font-editorial text-lg font-bold text-[#181715]">
          {model.name} Cost Optimization &amp; FAQ
        </h2>
        <div className="mt-4 space-y-4 text-sm">
          <div>
            <h3 className="font-bold text-[#181715]">
              How much does {model.name} cost per 1M tokens?
            </h3>
            <p className="mt-1 text-[#4a463f]">
              {model.name} by {model.provider} is priced at{" "}
              <strong>{formatTokenPrice(model.inputPer1M)}</strong> per 1M input tokens and{" "}
              <strong>{formatTokenPrice(model.outputPer1M)}</strong> per 1M output tokens with a{" "}
              {formatContextWindow(model.contextWindow)} context window.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-[#181715]">
              How can I reduce monthly spend on {model.name}?
            </h3>
            <p className="mt-1 text-[#4a463f]">
              Place static system instructions and shared schemas at the front of your prompt for
              automatic cache hits, cap max completion tokens with strict JSON schemas, and route
              simple classification tasks to lower-cost utility tiers.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
