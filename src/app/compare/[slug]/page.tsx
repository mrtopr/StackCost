import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import {
  formatContextWindow,
  formatTokenPrice,
  parseComparisonSlug,
} from "@/lib/store";
import { buildAffiliateUrl } from "@/lib/site-config";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pair = await parseComparisonSlug(slug);
  if (!pair) return { title: "Comparison Not Found" };

  return {
    title: `${pair.modelA.name} vs ${pair.modelB.name}: Pricing, Speed & Context Comparison`,
    description: `Side-by-side API cost comparison: ${pair.modelA.name} ($${pair.modelA.inputPer1M}/$${pair.modelA.outputPer1M}) vs ${pair.modelB.name} ($${pair.modelB.inputPer1M}/$${pair.modelB.outputPer1M}).`,
    alternates: { canonical: `/compare/${pair.slug}` },
  };
}

export default async function CompareModelsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pair = await parseComparisonSlug(slug);
  if (!pair) notFound();

  const { modelA, modelB } = pair;
  const workloadCostA = 10 * modelA.inputPer1M + 2 * modelA.outputPer1M;
  const workloadCostB = 10 * modelB.inputPer1M + 2 * modelB.outputPer1M;
  const cheaper = workloadCostA <= workloadCostB ? modelA : modelB;
  const higherQuality = modelA.qualityScore >= modelB.qualityScore ? modelA : modelB;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Which is cheaper: ${modelA.name} or ${modelB.name}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `For a standard 10M input + 2M output token monthly workload, ${cheaper.name} is cheaper at $${Math.min(
            workloadCostA,
            workloadCostB
          ).toFixed(2)}/mo compared to $${Math.max(workloadCostA, workloadCostB).toFixed(2)}/mo.`,
        },
      },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={faqSchema} />

      <Link
        href="/ai-models"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5c574d] hover:text-[#14532d]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to AI Model Index
      </Link>

      <h1 className="font-editorial mt-4 text-3xl font-bold text-[#181715]">
        {modelA.name} vs. {modelB.name}
      </h1>
      <p className="mt-2 text-sm text-[#4a463f]">
        Direct cost, context window, throughput, and benchmark comparison for production API workloads.
      </p>

      <div className="mt-6 rounded-2xl border border-[#cfe0d5] bg-[#e6f2ea] p-5 text-sm text-[#181715]">
        <strong className="text-[#14532d]">Quick Verdict:</strong>{" "}
        <strong>{cheaper.name}</strong> wins on token cost ($
        {Math.min(workloadCostA, workloadCostB).toFixed(2)} vs. $
        {Math.max(workloadCostA, workloadCostB).toFixed(2)} per 10M in / 2M out tokens), while{" "}
        <strong>{higherQuality.name}</strong> leads on capability index ({higherQuality.qualityScore}/100).
      </div>

      <AdSlot variant="leaderboard" />

      <div className="overflow-x-auto rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#e2d9c8] bg-[#f1ebe0] text-xs uppercase text-[#5c574d]">
            <tr>
              <th className="px-4 py-3.5">Metric</th>
              <th className="px-4 py-3.5 text-[#181715]">{modelA.name}</th>
              <th className="px-4 py-3.5 text-[#181715]">{modelB.name}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece4d5]">
            <tr>
              <td className="px-4 py-3.5 text-[#5c574d]">Provider</td>
              <td className="px-4 py-3.5 text-[#181715]">{modelA.provider}</td>
              <td className="px-4 py-3.5 text-[#181715]">{modelB.provider}</td>
            </tr>
            <tr>
              <td className="px-4 py-3.5 text-[#5c574d]">Input Price / 1M tokens</td>
              <td className="px-4 py-3.5 font-mono font-semibold text-[#14532d]">
                {formatTokenPrice(modelA.inputPer1M)}
              </td>
              <td className="px-4 py-3.5 font-mono font-semibold text-[#14532d]">
                {formatTokenPrice(modelB.inputPer1M)}
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3.5 text-[#5c574d]">Output Price / 1M tokens</td>
              <td className="px-4 py-3.5 font-mono font-semibold text-[#92400e]">
                {formatTokenPrice(modelA.outputPer1M)}
              </td>
              <td className="px-4 py-3.5 font-mono font-semibold text-[#92400e]">
                {formatTokenPrice(modelB.outputPer1M)}
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3.5 text-[#5c574d]">10M In + 2M Out Workload</td>
              <td className="px-4 py-3.5 font-mono font-bold text-[#181715]">
                ${workloadCostA.toFixed(2)}
              </td>
              <td className="px-4 py-3.5 font-mono font-bold text-[#181715]">
                ${workloadCostB.toFixed(2)}
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3.5 text-[#5c574d]">Context Window</td>
              <td className="px-4 py-3.5 text-[#181715]">
                {formatContextWindow(modelA.contextWindow)}
              </td>
              <td className="px-4 py-3.5 text-[#181715]">
                {formatContextWindow(modelB.contextWindow)}
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3.5 text-[#5c574d]">Speed</td>
              <td className="px-4 py-3.5 text-[#181715]">{modelA.speedTokensPerSec} tok/s</td>
              <td className="px-4 py-3.5 text-[#181715]">{modelB.speedTokensPerSec} tok/s</td>
            </tr>
            <tr>
              <td className="px-4 py-3.5 text-[#5c574d]">Open Weights</td>
              <td className="px-4 py-3.5 text-[#181715]">{modelA.openWeights ? "Yes" : "No"}</td>
              <td className="px-4 py-3.5 text-[#181715]">{modelB.openWeights ? "Yes" : "No"}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={buildAffiliateUrl(modelA.officialUrl, `compare-${modelA.slug}`)}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6ccb9] bg-[#fffdf8] px-4 py-2.5 text-xs font-semibold text-[#181715] hover:border-[#14532d]"
        >
          Try {modelA.name} API <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <a
          href={buildAffiliateUrl(modelB.officialUrl, `compare-${modelB.slug}`)}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6ccb9] bg-[#fffdf8] px-4 py-2.5 text-xs font-semibold text-[#181715] hover:border-[#14532d]"
        >
          Try {modelB.name} API <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <Link
          href="/calculators"
          className="inline-flex items-center rounded-xl bg-[#14532d] px-4 py-2.5 text-xs font-semibold text-[#fffdf8] hover:bg-[#166534]"
        >
          Simulate Your Custom Token Volume →
        </Link>
      </div>
    </div>
  );
}
